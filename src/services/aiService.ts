import type { SoilData, WeatherData, Location } from '../types';
import type { Farmer } from '../types';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export interface AdvisoryContext {
  location?: Location | null;
  weather?: WeatherData | null;
  soil?: SoilData | null;
  farmer?: Farmer | null;
}

export class AIService {
  async getCropAdvisory(
    prompt: string,
    language: 'en' | 'hi' | 'pa' | 'regional' = 'en',
    context?: AdvisoryContext
  ): Promise<string> {
    const token = localStorage.getItem('krishimitra_auth_token');
    if (!token) {
      return 'Please log in to use the AI crop advisor.';
    }

    const res = await fetch(`${API_BASE}/api/advisory/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        message: prompt,
        language,
        context: {
          location: context?.location
            ? {
                state: context.location.state,
                district: context.location.district,
                village: context.location.village,
                coordinates: context.location.coordinates,
              }
            : undefined,
          weather: context?.weather
            ? {
                temperature: context.weather.temperature,
                rainfall: context.weather.rainfall,
                humidity: context.weather.humidity,
              }
            : undefined,
          soil: context?.soil ?? undefined,
        },
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((err as { message?: string }).message || 'Advisory request failed');
    }

    const data = await res.json();
    return (data.reply as string) || 'No advice available.';
  }
}