/** Threshold rules ported from the former frontend weatherService (agronomic heuristics). */

export interface WeatherSnapshot {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
}

export function buildWeatherAlerts(weatherData: WeatherSnapshot): string[] {
  const alerts: string[] = [];

  if (weatherData.temperature > 40) {
    alerts.push('High temperature alert: Avoid field work during peak hours');
  }
  if (weatherData.rainfall > 50) {
    alerts.push('Heavy rainfall expected: Ensure proper drainage');
  }
  if (weatherData.windSpeed > 30) {
    alerts.push('Strong winds expected: Secure farm equipment');
  }
  if (weatherData.humidity > 80) {
    alerts.push('High humidity: Risk of fungal diseases');
  }

  return alerts;
}

export function buildIrrigationRecommendations(weatherData: WeatherSnapshot): string[] {
  const recommendations: string[] = [];

  if (weatherData.rainfall < 10 && weatherData.temperature > 30) {
    recommendations.push('Irrigation needed: Low rainfall and high temperature');
  }
  if (weatherData.humidity < 40) {
    recommendations.push('Increase irrigation frequency: Low humidity');
  }
  if (weatherData.rainfall > 30) {
    recommendations.push('Reduce irrigation: Sufficient rainfall received');
  }

  return recommendations;
}