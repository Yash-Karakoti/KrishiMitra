import { CropRecommendation, SoilData, WeatherData, Location } from '../types';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export class CropRecommendationService {
  async getRecommendations(
    location: Location,
    soilData: SoilData,
    weatherData: WeatherData,
    farmSize: number,
    season: string
  ): Promise<CropRecommendation[]> {
    void location;
    try {
      const forecast =
        weatherData.forecast?.length > 0
          ? weatherData.forecast.map((d) => ({
              temperature: { max: d.temperature.max },
            }))
          : [{ temperature: { max: weatherData.temperature } }];

      const res = await fetch(`${API_BASE}/api/crops/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          soil: soilData,
          weather: {
            temperature: weatherData.temperature,
            rainfall: weatherData.rainfall,
            forecast,
          },
          farmSize,
          season,
        }),
      });

      if (!res.ok) {
        console.error('Crop recommendation failed:', await res.text());
        return [];
      }

      const data = await res.json();
      return (data.recommendations ?? []).map((rec: Record<string, unknown>) => ({
        crop: rec.crop as CropRecommendation['crop'],
        score: Number(rec.score),
        scoreBreakdown: rec.scoreBreakdown as CropRecommendation['scoreBreakdown'],
        reasons: rec.reasons as string[],
        sowingDate: new Date(rec.sowingDate as string),
        harvestingDate: new Date(rec.harvestingDate as string),
        expectedYield: Number(rec.expectedYield),
        estimatedRevenue: Number(rec.estimatedRevenue),
      }));
    } catch (error) {
      console.error('Crop recommendation error:', error);
      return [];
    }
  }
}