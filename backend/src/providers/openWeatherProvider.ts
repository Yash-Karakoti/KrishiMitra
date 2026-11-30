import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'stormy';

export interface WeatherForecastDay {
  date: string;
  temperature: { min: number; max: number };
  humidity: number;
  rainfall: number;
  condition: WeatherCondition;
}

export interface OpenWeatherBundle {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  pressure: number;
  forecast: WeatherForecastDay[];
}

function mapCondition(conditions: string[]): WeatherCondition {
  const text = conditions.join(' ').toLowerCase();
  if (text.includes('thunder') || text.includes('storm')) return 'stormy';
  if (text.includes('rain') || text.includes('drizzle')) return 'rainy';
  if (text.includes('clear') || text.includes('sun')) return 'sunny';
  return 'cloudy';
}

/** OpenWeather One Call 2.5 — current conditions plus up to 7 daily steps. */
export async function fetchOpenWeather(lat: number, lng: number): Promise<OpenWeatherBundle> {
  if (!env.OPENWEATHER_API_KEY) {
    throw new AppError('OPENWEATHER_API_KEY is not configured on the server', 503);
  }

  const oneCallUrl = new URL('https://api.openweathermap.org/data/2.5/onecall');
  oneCallUrl.searchParams.set('lat', String(lat));
  oneCallUrl.searchParams.set('lon', String(lng));
  oneCallUrl.searchParams.set('exclude', 'minutely,hourly');
  oneCallUrl.searchParams.set('units', 'metric');
  oneCallUrl.searchParams.set('appid', env.OPENWEATHER_API_KEY);

  const response = await fetch(oneCallUrl);
  if (response.ok) {
    const data = (await response.json()) as {
      current: {
        temp: number;
        humidity: number;
        wind_speed: number;
        pressure: number;
        rain?: { '1h'?: number };
      };
      daily: Array<{
        dt: number;
        temp: { min: number; max: number };
        humidity: number;
        rain?: number;
        weather: { main: string }[];
      }>;
    };

    const forecast: WeatherForecastDay[] = data.daily.slice(0, 7).map((day) => ({
      date: new Date(day.dt * 1000).toISOString(),
      temperature: { min: day.temp.min, max: day.temp.max },
      humidity: day.humidity,
      rainfall: day.rain ?? 0,
      condition: mapCondition(day.weather.map((w) => w.main)),
    }));

    return {
      temperature: data.current.temp,
      humidity: data.current.humidity,
      rainfall: data.current.rain?.['1h'] ?? 0,
      windSpeed: data.current.wind_speed * 3.6,
      pressure: data.current.pressure,
      forecast,
    };
  }

  // Fallback: current weather + 5-day / 3-hour forecast aggregated to daily maxima.
  const currentUrl = new URL('https://api.openweathermap.org/data/2.5/weather');
  currentUrl.searchParams.set('lat', String(lat));
  currentUrl.searchParams.set('lon', String(lng));
  currentUrl.searchParams.set('units', 'metric');
  currentUrl.searchParams.set('appid', env.OPENWEATHER_API_KEY);

  const forecastUrl = new URL('https://api.openweathermap.org/data/2.5/forecast');
  forecastUrl.searchParams.set('lat', String(lat));
  forecastUrl.searchParams.set('lon', String(lng));
  forecastUrl.searchParams.set('units', 'metric');
  forecastUrl.searchParams.set('appid', env.OPENWEATHER_API_KEY);

  const [currentRes, forecastRes] = await Promise.all([fetch(currentUrl), fetch(forecastUrl)]);
  if (!currentRes.ok || !forecastRes.ok) {
    const detail = !currentRes.ok ? await currentRes.text() : await forecastRes.text();
    throw new AppError(`OpenWeatherMap request failed: ${detail.slice(0, 200)}`, 502);
  }

  const current = (await currentRes.json()) as {
    main: { temp: number; humidity: number; pressure: number };
    wind: { speed: number };
    rain?: { '1h'?: number };
  };
  const forecastPayload = (await forecastRes.json()) as {
    list: Array<{
      dt: number;
      main: { temp_min: number; temp_max: number; humidity: number };
      rain?: { '3h'?: number };
      weather: { main: string }[];
    }>;
  };

  const byDay = new Map<string, WeatherForecastDay>();
  for (const step of forecastPayload.list) {
    const key = new Date(step.dt * 1000).toISOString().slice(0, 10);
    const rain = step.rain?.['3h'] ?? 0;
    const existing = byDay.get(key);
    if (!existing) {
      byDay.set(key, {
        date: new Date(step.dt * 1000).toISOString(),
        temperature: { min: step.main.temp_min, max: step.main.temp_max },
        humidity: step.main.humidity,
        rainfall: rain,
        condition: mapCondition(step.weather.map((w) => w.main)),
      });
    } else {
      existing.temperature.min = Math.min(existing.temperature.min, step.main.temp_min);
      existing.temperature.max = Math.max(existing.temperature.max, step.main.temp_max);
      existing.rainfall += rain;
    }
  }

  return {
    temperature: current.main.temp,
    humidity: current.main.humidity,
    rainfall: current.rain?.['1h'] ?? 0,
    windSpeed: current.wind.speed * 3.6,
    pressure: current.main.pressure,
    forecast: Array.from(byDay.values()).slice(0, 7),
  };
}