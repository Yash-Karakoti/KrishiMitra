import { WeatherData, WeatherForecast, Location } from '../types';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export interface WeatherAlertsResponse {
  weather: {
    temperature: number;
    humidity: number;
    rainfall: number;
    windSpeed: number;
    pressure: number;
  };
  alerts: string[];
  irrigationRecommendations: string[];
}

export class WeatherService {
  async getCurrentWeather(location: Location): Promise<WeatherData | null> {
    const { lat, lng } = location.coordinates;
    try {
      const res = await fetch(
        `${API_BASE}/api/weather/forecast?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`
      );
      if (!res.ok) {
        console.error('Weather forecast failed:', await res.text());
        return null;
      }
      const data = await res.json();
      const forecast: WeatherForecast[] = (data.forecast ?? []).map(
        (day: {
          date: string;
          temperature: { min: number; max: number };
          humidity: number;
          rainfall: number;
          condition: WeatherForecast['condition'];
        }) => ({
          date: new Date(day.date),
          temperature: day.temperature,
          humidity: day.humidity,
          rainfall: day.rainfall,
          condition: day.condition,
        })
      );

      return {
        temperature: data.temperature,
        humidity: data.humidity,
        rainfall: data.rainfall,
        windSpeed: data.windSpeed,
        pressure: data.pressure,
        forecast,
      };
    } catch (error) {
      console.error('Error fetching weather data:', error);
      return null;
    }
  }

  async getAlertsAndIrrigation(location: Location): Promise<WeatherAlertsResponse | null> {
    const { lat, lng } = location.coordinates;
    try {
      const res = await fetch(
        `${API_BASE}/api/weather/alerts?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`
      );
      if (!res.ok) {
        console.error('Weather alerts failed:', await res.text());
        return null;
      }
      return (await res.json()) as WeatherAlertsResponse;
    } catch (error) {
      console.error('Error fetching weather alerts:', error);
      return null;
    }
  }
}