import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { prisma } from '../config/prisma.js';

const DEFAULT_RESOURCE = '9ef84268-d588-465a-a308-a864a43d0070';

export interface MandiPriceRow {
  commodity: string;
  state: string;
  district: string;
  market: string;
  modalPrice: number;
  minPrice?: number;
  maxPrice?: number;
  unit: string;
  arrivalDate: Date;
}

function parseIndianDate(value: string | undefined): Date {
  if (!value) return new Date();
  const parts = value.replace(/\./g, '/').split(/[\/]/);
  if (parts.length === 3) {
    const [dd, mm, yyyy] = parts.map((p) => parseInt(p, 10));
    if (!isNaN(dd) && !isNaN(mm) && !isNaN(yyyy)) {
      return new Date(yyyy, mm - 1, dd);
    }
  }
  return new Date();
}

export async function fetchAgmarknetPrices(
  limit: number,
  state?: string,
  commodity?: string
): Promise<{ rows: MandiPriceRow[]; source: string; cachedOnly: boolean }> {
  if (!env.DATA_GOV_IN_API_KEY) {
    const cached = await readLatestFromCache(state, commodity, limit);
    if (cached.length === 0) {
      throw new AppError(
        'DATA_GOV_IN_API_KEY is not configured and no cached mandi prices exist',
        503
      );
    }
    return { rows: cached, source: 'agmarknet-data-gov-in', cachedOnly: true };
  }

  const base =
    env.DATA_GOV_IN_RESOURCE_URL ??
    `https://api.data.gov.in/resource/${DEFAULT_RESOURCE}`;

  const url = new URL(base);
  url.searchParams.set('api-key', env.DATA_GOV_IN_API_KEY);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', String(limit));
  if (state && state !== 'all') url.searchParams.set('filters[state]', state);
  if (commodity) url.searchParams.set('filters[commodity]', commodity);

  const resp = await fetch(url.toString());
  if (!resp.ok) {
    const cached = await readLatestFromCache(state, commodity, limit);
    if (cached.length > 0) {
      return { rows: cached, source: 'agmarknet-data-gov-in', cachedOnly: true };
    }
    throw new AppError(`Agmarknet API error: HTTP ${resp.status}`, 502);
  }

  const data = (await resp.json()) as { records?: Record<string, unknown>[] };
  const records = Array.isArray(data.records) ? data.records : [];
  if (records.length === 0) {
    const cached = await readLatestFromCache(state, commodity, limit);
    if (cached.length > 0) {
      return { rows: cached, source: 'agmarknet-data-gov-in', cachedOnly: true };
    }
    throw new AppError('Agmarknet returned no records for this query', 404);
  }

  const rows: MandiPriceRow[] = records.map((r) => {
    const modal = Number(r.modal_price);
    const min = Number(r.min_price);
    const max = Number(r.max_price);
    const modalPrice =
      isFinite(modal) && modal > 0
        ? modal
        : isFinite(min) && isFinite(max)
          ? (min + max) / 2
          : 0;

    return {
      commodity: String(r.commodity ?? 'Unknown'),
      state: String(r.state ?? ''),
      district: String(r.district ?? ''),
      market: String(r.market ?? ''),
      modalPrice,
      minPrice: isFinite(min) ? min : undefined,
      maxPrice: isFinite(max) ? max : undefined,
      unit: 'quintal',
      arrivalDate: parseIndianDate(String(r.arrival_date ?? '')),
    };
  });

  await persistMandiRows(rows);
  return { rows, source: 'agmarknet-data-gov-in', cachedOnly: false };
}

async function persistMandiRows(rows: MandiPriceRow[]): Promise<void> {
  if (rows.length === 0) return;
  await prisma.mandiPriceCache.createMany({
    data: rows.map((r) => ({
      commodity: r.commodity,
      state: r.state,
      district: r.district,
      market: r.market,
      modalPrice: r.modalPrice,
      minPrice: r.minPrice,
      maxPrice: r.maxPrice,
      unit: r.unit,
      arrivalDate: r.arrivalDate,
      source: 'agmarknet-data-gov-in',
    })),
  });
}

async function readLatestFromCache(
  state?: string,
  commodity?: string,
  limit = 100
): Promise<MandiPriceRow[]> {
  const where: { state?: string; commodity?: { equals: string; mode: 'insensitive' } } = {};
  if (state && state !== 'all') where.state = state;
  if (commodity) where.commodity = { equals: commodity, mode: 'insensitive' };

  const rows = await prisma.mandiPriceCache.findMany({
    where,
    orderBy: { fetchedAt: 'desc' },
    take: limit * 3,
  });

  const seen = new Set<string>();
  const unique: MandiPriceRow[] = [];
  for (const r of rows) {
    const key = `${r.commodity}|${r.market}|${r.state}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({
      commodity: r.commodity,
      state: r.state,
      district: r.district,
      market: r.market,
      modalPrice: r.modalPrice,
      minPrice: r.minPrice ?? undefined,
      maxPrice: r.maxPrice ?? undefined,
      unit: r.unit,
      arrivalDate: r.arrivalDate,
    });
    if (unique.length >= limit) break;
  }
  return unique;
}