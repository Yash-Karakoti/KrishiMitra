import { MarketPrice } from '../types';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export interface MarketTrendPoint {
  commodity: string;
  percentChange: number;
  direction: 'up' | 'down' | 'stable';
  series: { date: string; avgModalPrice: number }[];
}

export class MarketService {
  private marketPrices: MarketPrice[] = [];

  async fetchLivePrices(
    limit: number = 100,
    state?: string,
    commodity?: string
  ): Promise<MarketPrice[]> {
    try {
      const params = new URLSearchParams({ limit: String(limit) });
      if (state && state !== 'all') params.set('state', state);
      if (commodity) params.set('commodity', commodity);

      const res = await fetch(`${API_BASE}/api/market/prices?${params}`);
      if (!res.ok) {
        console.error('Market prices failed:', await res.text());
        return this.marketPrices;
      }

      const data = await res.json();
      const mapped: MarketPrice[] = (data.prices ?? []).map(
        (p: {
          cropId: string;
          cropName: string;
          price: number;
          unit: string;
          location: string;
          date: string;
          trend: 'up' | 'down' | 'stable';
        }) => ({
          cropId: p.cropId,
          cropName: p.cropName,
          price: p.price,
          unit: p.unit as MarketPrice['unit'],
          location: p.location,
          date: new Date(p.date),
          trend: p.trend,
        })
      );

      this.marketPrices = mapped;
      return mapped;
    } catch (error) {
      console.error('Failed to fetch market prices:', error);
      return this.marketPrices;
    }
  }

  async fetchTrends(state: string, commodity?: string): Promise<MarketTrendPoint[]> {
    const params = new URLSearchParams({ state });
    if (commodity) params.set('commodity', commodity);
    try {
      const res = await fetch(`${API_BASE}/api/market/trends?${params}`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.trends ?? [];
    } catch {
      return [];
    }
  }

  async fetchAlerts(state: string, commodity?: string): Promise<string[]> {
    const params = new URLSearchParams({ state });
    if (commodity && commodity !== 'all') params.set('commodity', commodity);
    try {
      const res = await fetch(`${API_BASE}/api/market/alerts?${params}`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.alerts ?? [];
    } catch {
      return [];
    }
  }

  getAllMarketPrices(): MarketPrice[] {
    return this.marketPrices;
  }
}