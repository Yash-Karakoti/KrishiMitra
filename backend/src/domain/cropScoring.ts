import type { SoilInput } from './soilAnalysis.js';

export type CropSeason = 'kharif' | 'rabi' | 'zaid' | 'all';
export type WaterRequirement = 'low' | 'medium' | 'high';

export interface CropRecord {
  code: string;
  name: string;
  nameHindi: string;
  season: CropSeason;
  durationDays: number;
  waterRequirement: WaterRequirement;
  soilTypes: string[];
  tempMin: number;
  tempMax: number;
  yieldKgPerAcre: number;
  mspPerQuintal: number;
  sowingStartMonth: number;
  sowingEndMonth: number;
  sowingStartDay: number;
  sowingEndDay: number;
}

export interface WeatherInput {
  temperature: number;
  rainfall: number;
  forecast: { temperature: { max: number } }[];
}

export interface ScoreBreakdown {
  soil: { weight: number; awarded: number; matched: boolean };
  temperature: { weight: number; awarded: number; matched: boolean; avgTemp?: number };
  season: { weight: number; awarded: number; matched: boolean };
  water: { weight: number; awarded: number; matched: boolean };
  price: { weight: number; awarded: number; matched: boolean; pricePerKg?: number };
  total: number;
}

const WEIGHTS = {
  soil: 0.3,
  temperature: 0.25,
  season: 0.2,
  water: 0.15,
  price: 0.1,
};

export function scoreCrop(
  crop: CropRecord,
  soil: SoilInput,
  weather: WeatherInput,
  requestSeason: string
): { score: number; breakdown: ScoreBreakdown; reasons: string[] } {
  const reasons: string[] = [];

  const soilMatched = crop.soilTypes.includes(soil.type);
  const soilAwarded = soilMatched ? WEIGHTS.soil : 0;
  if (soilMatched) reasons.push(`Suitable for ${soil.type} soil`);

  const forecastMax = weather.forecast[0]?.temperature?.max ?? weather.temperature;
  const avgTemp = (weather.temperature + forecastMax) / 2;
  const tempMatched = avgTemp >= crop.tempMin && avgTemp <= crop.tempMax;
  const tempAwarded = tempMatched ? WEIGHTS.temperature : 0;
  if (tempMatched) reasons.push('Temperature range matches crop needs');

  const seasonMatched = crop.season === requestSeason || crop.season === 'all';
  const seasonAwarded = seasonMatched ? WEIGHTS.season : 0;
  if (seasonMatched) reasons.push(`Fits ${requestSeason} season planning`);

  const rainfall = weather.rainfall;
  let waterMatched = false;
  if (crop.waterRequirement === 'high' && rainfall > 100) waterMatched = true;
  else if (crop.waterRequirement === 'medium' && rainfall > 50) waterMatched = true;
  else if (crop.waterRequirement === 'low' && rainfall < 100) waterMatched = true;
  const waterAwarded = waterMatched ? WEIGHTS.water : 0;
  if (waterMatched) reasons.push('Water requirement aligns with rainfall pattern');

  const pricePerKg = crop.mspPerQuintal / 100;
  const priceMatched = pricePerKg > 20 || crop.mspPerQuintal === 0;
  const priceAwarded = priceMatched ? WEIGHTS.price : 0;
  if (pricePerKg > 20) reasons.push('Strong MSP / reference price');
  if (crop.yieldKgPerAcre > 2000) reasons.push('High yield potential');

  const total =
    soilAwarded + tempAwarded + seasonAwarded + waterAwarded + priceAwarded;

  return {
    score: total,
    breakdown: {
      soil: { weight: WEIGHTS.soil, awarded: soilAwarded, matched: soilMatched },
      temperature: { weight: WEIGHTS.temperature, awarded: tempAwarded, matched: tempMatched, avgTemp },
      season: { weight: WEIGHTS.season, awarded: seasonAwarded, matched: seasonMatched },
      water: { weight: WEIGHTS.water, awarded: waterAwarded, matched: waterMatched },
      price: { weight: WEIGHTS.price, awarded: priceAwarded, matched: priceMatched, pricePerKg },
      total,
    },
    reasons,
  };
}

export function deriveSowingDate(crop: CropRecord, refDate = new Date()): Date {
  const year = refDate.getFullYear();
  const start = new Date(year, crop.sowingStartMonth - 1, crop.sowingStartDay);
  const end = new Date(year, crop.sowingEndMonth - 1, crop.sowingEndDay);

  if (refDate <= end) {
    if (refDate < start) return start;
    return new Date(refDate);
  }

  // Next year's window
  return new Date(year + 1, crop.sowingStartMonth - 1, crop.sowingStartDay);
}

export function expectedYieldKgPerAcre(
  crop: CropRecord,
  soil: SoilInput,
  weather: WeatherInput
): number {
  let multiplier = 1;
  if (soil.organicMatter > 2) multiplier *= 1.2;
  if (soil.ph >= 6 && soil.ph <= 7.5) multiplier *= 1.1;
  if (weather.temperature >= crop.tempMin && weather.temperature <= crop.tempMax) {
    multiplier *= 1.1;
  }
  return Math.round(crop.yieldKgPerAcre * multiplier);
}

export function estimatedRevenue(
  yieldKgPerAcre: number,
  crop: CropRecord,
  farmSizeAcres: number
): number {
  const pricePerKg = crop.mspPerQuintal > 0 ? crop.mspPerQuintal / 100 : 15;
  return Math.round(yieldKgPerAcre * pricePerKg * farmSizeAcres);
}

export function inferActiveSeason(refDate = new Date()): CropSeason {
  const month = refDate.getMonth() + 1;
  if (month >= 6 && month <= 9) return 'kharif';
  if (month >= 10 || month <= 2) return 'rabi';
  return 'zaid';
}