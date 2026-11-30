import { analyzeSoilHealth, type SoilInput } from '../domain/soilAnalysis.js';
import { prisma } from '../config/prisma.js';
import { getLocationSoilLand } from '../providers/bhuvanProvider.js';

export function runSoilAnalyze(body: SoilInput) {
  const analysis = analyzeSoilHealth(body);
  return { soil: body, analysis };
}

export async function runFertilizerPlan(
  soilData: SoilInput,
  cropType: string,
  farmSize: number
) {
  const products = await prisma.fertilizerProduct.findMany();
  const price = Object.fromEntries(products.map((p) => [p.code, p]));

  const fertilizers: {
    name: string;
    amount: number;
    unit: string;
    timing: string;
  }[] = [];
  let totalCost = 0;

  if (soilData.nutrients.nitrogen < 40) {
    const amount = Math.max(0, (50 - soilData.nutrients.nitrogen) * farmSize * 0.1);
    const urea = price.urea;
    fertilizers.push({
      name: urea?.name ?? 'Urea (46-0-0)',
      amount: Math.round(amount * 100) / 100,
      unit: urea?.unit ?? 'kg',
      timing: urea?.applicationNotes ?? 'Split application',
    });
    totalCost += amount * (urea?.pricePerUnit ?? 15);
  }

  if (soilData.nutrients.phosphorus < 20) {
    const amount = Math.max(0, (30 - soilData.nutrients.phosphorus) * farmSize * 0.05);
    const dap = price.dap;
    fertilizers.push({
      name: dap?.name ?? 'DAP (18-46-0)',
      amount: Math.round(amount * 100) / 100,
      unit: dap?.unit ?? 'kg',
      timing: dap?.applicationNotes ?? 'Basal at sowing',
    });
    totalCost += amount * (dap?.pricePerUnit ?? 25);
  }

  if (soilData.nutrients.potassium < 150) {
    const amount = Math.max(0, (200 - soilData.nutrients.potassium) * farmSize * 0.02);
    const mop = price.mop;
    fertilizers.push({
      name: mop?.name ?? 'MOP (0-0-60)',
      amount: Math.round(amount * 100) / 100,
      unit: mop?.unit ?? 'kg',
      timing: mop?.applicationNotes ?? 'Basal at sowing',
    });
    totalCost += amount * (mop?.pricePerUnit ?? 20);
  }

  if (soilData.organicMatter < 2.0) {
    const amount = farmSize * 2;
    const fym = price.fym;
    fertilizers.push({
      name: fym?.name ?? 'Farm Yard Manure',
      amount: Math.round(amount * 100) / 100,
      unit: fym?.unit ?? 'tons',
      timing: fym?.applicationNotes ?? 'Before sowing',
    });
    totalCost += amount * (fym?.pricePerUnit ?? 500);
  }

  const applicationSchedule = [
    { date: '15 days before sowing', activity: 'Apply organic manure and prepare soil' },
    { date: 'At sowing', activity: 'Apply basal fertilizers (DAP, MOP)' },
    { date: '25-30 days after sowing', activity: 'First top dressing of urea' },
    { date: '45-50 days after sowing', activity: 'Second top dressing of urea' },
  ];

  return {
    cropType,
    farmSize,
    health: analyzeSoilHealth(soilData),
    fertilizers,
    totalCost: Math.round(totalCost),
    applicationSchedule,
    referenceProducts: products.map((p) => ({
      code: p.code,
      name: p.name,
      npkRatio: p.npkRatio,
      pricePerUnit: p.pricePerUnit,
      unit: p.unit,
    })),
  };
}

export async function getSoilLocationContext(
  state: string,
  district: string | undefined,
  lat: number,
  lng: number
) {
  void lat;
  void lng;
  const land = await getLocationSoilLand(state, district);
  const soilTypes = await prisma.soilTypeReference.findMany();
  return { land, soilTypes };
}