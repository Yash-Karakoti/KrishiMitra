import { prisma } from '../config/prisma.js';
import { fetchAgmarknetPrices } from '../providers/agmarknetProvider.js';
import { getEnamMarketMeta } from '../providers/enamProvider.js';

export type TrendDirection = 'up' | 'down' | 'stable';

export async function getMarketPrices(state?: string, commodity?: string, limit = 200) {
  const result = await fetchAgmarknetPrices(limit, state, commodity);

  const prices = await Promise.all(
    result.rows.map(async (row) => {
      const trend = await computeSevenDayTrend(row.state, row.commodity, row.modalPrice);
      const location = [row.market, row.district, row.state].filter(Boolean).join(', ');
      return {
        cropId: row.commodity.toLowerCase().replace(/\s+/g, '-'),
        cropName: row.commodity,
        price: row.modalPrice,
        unit: 'quintal' as const,
        location: location || 'N/A',
        date: row.arrivalDate.toISOString(),
        trend: trend.direction,
        trendPercent: trend.percentChange,
      };
    })
  );

  return {
    prices,
    meta: {
      provider: result.source,
      cachedOnly: result.cachedOnly,
      fetchedAt: new Date().toISOString(),
      ...getEnamMarketMeta(),
    },
  };
}

export async function computeSevenDayTrend(
  state: string,
  commodity: string,
  currentModal?: number
): Promise<{ direction: TrendDirection; percentChange: number }> {
  const since = new Date();
  since.setDate(since.getDate() - 7);

  const history = await prisma.mandiPriceCache.findMany({
    where: {
      state,
      commodity: { equals: commodity, mode: 'insensitive' },
      arrivalDate: { gte: since },
    },
    orderBy: { arrivalDate: 'asc' },
  });

  if (history.length < 2) {
    return { direction: 'stable', percentChange: 0 };
  }

  const byDay = new Map<string, number[]>();
  for (const row of history) {
    const key = row.arrivalDate.toISOString().slice(0, 10);
    const list = byDay.get(key) ?? [];
    list.push(row.modalPrice);
    byDay.set(key, list);
  }

  const dailyAvgs = Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, prices]) => prices.reduce((s, p) => s + p, 0) / prices.length);

  const first = dailyAvgs[0];
  const last = currentModal ?? dailyAvgs[dailyAvgs.length - 1];
  const percentChange = first > 0 ? ((last - first) / first) * 100 : 0;

  let direction: TrendDirection = 'stable';
  if (percentChange > 2) direction = 'up';
  else if (percentChange < -2) direction = 'down';

  return {
    direction,
    percentChange: Math.round(percentChange * 100) / 100,
  };
}

export async function getMarketTrends(state: string, commodity?: string) {
  const since = new Date();
  since.setDate(since.getDate() - 7);

  const where: {
    state: string;
    arrivalDate: { gte: Date };
    commodity?: { equals: string; mode: 'insensitive' };
  } = { state, arrivalDate: { gte: since } };
  if (commodity) where.commodity = { equals: commodity, mode: 'insensitive' };

  const rows = await prisma.mandiPriceCache.findMany({
    where,
    orderBy: { arrivalDate: 'asc' },
  });

  const commodities = new Map<
    string,
    { points: { date: string; avgModalPrice: number }[]; percentChange: number; direction: TrendDirection }
  >();

  for (const row of rows) {
    const key = row.commodity;
    const day = row.arrivalDate.toISOString().slice(0, 10);
    const bucket = commodities.get(key) ?? { points: [], percentChange: 0, direction: 'stable' as TrendDirection };

    const existing = bucket.points.find((p) => p.date === day);
    if (existing) {
      existing.avgModalPrice = (existing.avgModalPrice + row.modalPrice) / 2;
    } else {
      bucket.points.push({ date: day, avgModalPrice: row.modalPrice });
    }
    commodities.set(key, bucket);
  }

  const trends = [];
  for (const [name, bucket] of commodities.entries()) {
    bucket.points.sort((a, b) => a.date.localeCompare(b.date));
    const first = bucket.points[0]?.avgModalPrice ?? 0;
    const last = bucket.points[bucket.points.length - 1]?.avgModalPrice ?? 0;
    const percentChange = first > 0 ? ((last - first) / first) * 100 : 0;
    let direction: TrendDirection = 'stable';
    if (percentChange > 2) direction = 'up';
    else if (percentChange < -2) direction = 'down';
    trends.push({
      commodity: name,
      percentChange: Math.round(percentChange * 100) / 100,
      direction,
      series: bucket.points,
    });
  }

  trends.sort((a, b) => Math.abs(b.percentChange) - Math.abs(a.percentChange));

  return {
    state,
    commodity: commodity ?? 'all',
    windowDays: 7,
    trends,
    meta: getEnamMarketMeta(),
  };
}

export async function getMarketAlerts(state: string, commodity?: string) {
  const trendPayload = await getMarketTrends(state, commodity);
  const alerts: string[] = [];

  for (const t of trendPayload.trends) {
    if (t.direction === 'up' && t.percentChange >= 5) {
      alerts.push(
        `${t.commodity} up ${t.percentChange}% over 7 days in ${state} (Agmarknet cache)`
      );
    }
    if (t.direction === 'down' && t.percentChange <= -5) {
      alerts.push(
        `${t.commodity} down ${Math.abs(t.percentChange)}% over 7 days in ${state} — consider holding sale`
      );
    }
  }

  const crop = commodity
    ? await prisma.cropReference.findFirst({
        where: { name: { equals: commodity, mode: 'insensitive' } },
      })
    : null;

  if (crop && crop.mspPerQuintal > 0 && commodity) {
    const latest = await prisma.mandiPriceCache.findFirst({
      where: { state, commodity: { equals: commodity, mode: 'insensitive' } },
      orderBy: { fetchedAt: 'desc' },
    });
    if (latest && latest.modalPrice < crop.mspPerQuintal) {
      alerts.push(
        `${commodity} modal ₹${latest.modalPrice}/quintal below MSP ₹${crop.mspPerQuintal}/quintal`
      );
    }
  }

  return {
    state,
    commodity: commodity ?? 'all',
    alerts: Array.from(new Set(alerts)).slice(0, 12),
    meta: getEnamMarketMeta(),
  };
}