import { FinancialScheme } from '../types';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export class SchemeService {
  async fetchSchemes(): Promise<FinancialScheme[]> {
    const res = await fetch(`${API_BASE}/api/schemes`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.schemes ?? []) as FinancialScheme[];
  }
}