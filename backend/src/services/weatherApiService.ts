import { buildIrrigationRecommendations, buildWeatherAlerts } from '../domain/weatherAdvisory.js';
import { fetchOpenWeather } from '../providers/openWeatherProvider.js';
import { getImdSupplement } from '../providers/imdProvider.js';

export async function getForecast(lat: number, lng: number) {
  const openWeather = await fetchOpenWeather(lat, lng);
  const imdMeta = await getImdSupplement(lat, lng);

  return {
    ...openWeather,
    meta: {
      provider: 'openweathermap' as const,
      imd: imdMeta.imd,
      disclaimer:
        'Numerical forecast fields are sourced from OpenWeatherMap. IMD is supplementary metadata when credentials are configured.',
    },
  };
}

export async function getAlerts(lat: number, lng: number) {
  const openWeather = await fetchOpenWeather(lat, lng);
  const imdMeta = await getImdSupplement(lat, lng);

  const snapshot = {
    temperature: openWeather.temperature,
    humidity: openWeather.humidity,
    rainfall: openWeather.rainfall,
    windSpeed: openWeather.windSpeed,
  };

  return {
    weather: {
      temperature: openWeather.temperature,
      humidity: openWeather.humidity,
      rainfall: openWeather.rainfall,
      windSpeed: openWeather.windSpeed,
      pressure: openWeather.pressure,
    },
    alerts: buildWeatherAlerts(snapshot),
    irrigationRecommendations: buildIrrigationRecommendations(snapshot),
    meta: {
      provider: 'openweathermap' as const,
      imd: imdMeta.imd,
    },
  };
}