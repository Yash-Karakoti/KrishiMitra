import { SoilData, Location, SoilHealthAnalysis } from '../types';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export interface FertilizerPlan {
  fertilizers: { name: string; amount: number; unit: string; timing: string }[];
  totalCost: number;
  applicationSchedule: { date: string; activity: string }[];
}

export class SoilService {
  async analyzeSoilHealth(soilData: SoilData): Promise<SoilHealthAnalysis | null> {
    try {
      const res = await fetch(`${API_BASE}/api/soil/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(soilData),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.analysis as SoilHealthAnalysis;
    } catch {
      return null;
    }
  }

  async getFertilizerRecommendations(
    soilData: SoilData,
    cropType: string,
    farmSize: number
  ): Promise<FertilizerPlan | null> {
    try {
      const res = await fetch(`${API_BASE}/api/soil/fertilizer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soil: soilData, cropType, farmSize }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return {
        fertilizers: data.fertilizers,
        totalCost: data.totalCost,
        applicationSchedule: data.applicationSchedule,
      };
    } catch {
      return null;
    }
  }

  async getLocationSoilHints(
    location: Location
  ): Promise<{ soilTypeCode?: string; typicalPh?: number; message?: string } | null> {
    const { lat, lng } = location.coordinates;
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      state: location.state,
      district: location.district || '',
    });
    try {
      const res = await fetch(`${API_BASE}/api/soil/location?${params}`);
      if (!res.ok) return null;
      const data = await res.json();
      return {
        soilTypeCode: data.land?.soilTypeCode,
        typicalPh: data.land?.typicalPh,
        message: data.land?.message,
      };
    } catch {
      return null;
    }
  }

  getSoilTestingRecommendations(location: Location): {
    labs: { name: string; location: string; contact: string; cost: number }[];
    parameters: string[];
    frequency: string;
  } {
    return {
      labs: [
        {
          name: 'Soil Testing Laboratory',
          location: `Agricultural University, ${location.state}`,
          contact: 'Contact your district KVK',
          cost: 500,
        },
      ],
      parameters: ['pH', 'Organic Matter', 'N', 'P', 'K'],
      frequency: 'Test soil every 2–3 years or before major crop changes',
    };
  }
}