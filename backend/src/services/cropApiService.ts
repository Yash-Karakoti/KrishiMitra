import { prisma } from '../config/prisma.js';
import type { SoilInput } from '../domain/soilAnalysis.js';
import {
  type CropRecord,
  type WeatherInput,
  deriveSowingDate,
  estimatedRevenue,
  expectedYieldKgPerAcre,
  scoreCrop,
} from '../domain/cropScoring.js';

function mapCrop(row: {
  code: string;
  name: string;
  nameHindi: string;
  season: string;
  durationDays: number;
  waterRequirement: string;
  soilTypes: string[];
  tempMin: number;
  tempMax: number;
  yieldKgPerAcre: number;
  mspPerQuintal: number;
  sowingStartMonth: number;
  sowingEndMonth: number;
  sowingStartDay: number;
  sowingEndDay: number;
}): CropRecord {
  return {
    ...row,
    season: row.season as CropRecord['season'],
    waterRequirement: row.waterRequirement as CropRecord['waterRequirement'],
  };
}

export async function recommendCrops(input: {
  soil: SoilInput;
  weather: WeatherInput;
  farmSize: number;
  season: string;
  minScore?: number;
}) {
  const crops = await prisma.cropReference.findMany({ orderBy: { name: 'asc' } });
  const threshold = input.minScore ?? 0.6;
  const recommendations = [];

  for (const dbCrop of crops) {
    const crop = mapCrop(dbCrop);
    const { score, breakdown, reasons } = scoreCrop(
      crop,
      input.soil,
      input.weather,
      input.season
    );

    if (score < threshold) continue;

    const sowingDate = deriveSowingDate(crop);
    const harvestingDate = new Date(
      sowingDate.getTime() + crop.durationDays * 24 * 60 * 60 * 1000
    );
    const expectedYield = expectedYieldKgPerAcre(crop, input.soil, input.weather);
    const revenue = estimatedRevenue(expectedYield, crop, input.farmSize);

    recommendations.push({
      crop: {
        id: crop.code,
        name: crop.name,
        nameHindi: crop.nameHindi,
        season: crop.season,
        duration: crop.durationDays,
        waterRequirement: crop.waterRequirement,
        soilType: crop.soilTypes,
        temperatureRange: { min: crop.tempMin, max: crop.tempMax },
        yield: crop.yieldKgPerAcre,
        marketPrice: crop.mspPerQuintal / 100,
        mspPerQuintal: crop.mspPerQuintal,
      },
      score,
      scoreBreakdown: breakdown,
      reasons,
      sowingDate: sowingDate.toISOString(),
      harvestingDate: harvestingDate.toISOString(),
      expectedYield,
      estimatedRevenue: revenue,
    });
  }

  recommendations.sort((a, b) => b.score - a.score);
  return { season: input.season, recommendations, cropCount: crops.length };
}