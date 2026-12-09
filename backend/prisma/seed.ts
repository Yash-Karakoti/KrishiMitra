import { PrismaClient } from '@prisma/client';
import { CROP_SEED_ROWS } from './cropSeedData.js';
import { MANDI_REFERENCE_ROWS } from '../src/reference/mandiReferenceData.js';

const prisma = new PrismaClient();

async function main() {
  const soilTypes = [
    {
      code: 'clay',
      name: 'Clay',
      description: 'Fine particles, high water retention, slower drainage.',
      phMin: 6.0,
      phMax: 7.5,
      organicMatterTypical: 2.2,
    },
    {
      code: 'sandy',
      name: 'Sandy',
      description: 'Coarse texture, fast drainage, lower nutrient holding.',
      phMin: 5.8,
      phMax: 7.2,
      organicMatterTypical: 1.2,
    },
    {
      code: 'loamy',
      name: 'Loamy',
      description: 'Balanced texture; generally good for most field crops.',
      phMin: 6.2,
      phMax: 7.4,
      organicMatterTypical: 2.5,
    },
    {
      code: 'silty',
      name: 'Silty',
      description: 'Smooth texture, moderate drainage, prone to compaction.',
      phMin: 6.0,
      phMax: 7.3,
      organicMatterTypical: 2.0,
    },
  ];

  for (const row of soilTypes) {
    await prisma.soilTypeReference.upsert({
      where: { code: row.code },
      create: row,
      update: row,
    });
  }

  const fertilizers = [
    {
      code: 'urea',
      name: 'Urea (46-0-0)',
      npkRatio: '46-0-0',
      unit: 'kg',
      pricePerUnit: 15,
      applicationNotes: 'Split application — 50% at sowing, 50% at flowering.',
    },
    {
      code: 'dap',
      name: 'DAP (18-46-0)',
      npkRatio: '18-46-0',
      unit: 'kg',
      pricePerUnit: 25,
      applicationNotes: 'Basal application at sowing.',
    },
    {
      code: 'mop',
      name: 'MOP (0-0-60)',
      npkRatio: '0-0-60',
      unit: 'kg',
      pricePerUnit: 20,
      applicationNotes: 'Basal application at sowing.',
    },
    {
      code: 'fym',
      name: 'Farm Yard Manure',
      npkRatio: 'organic',
      unit: 'tons',
      pricePerUnit: 500,
      applicationNotes: 'Apply 15–20 days before sowing.',
    },
  ];

  for (const row of fertilizers) {
    await prisma.fertilizerProduct.upsert({
      where: { code: row.code },
      create: row,
      update: row,
    });
  }

  const regions = [
    {
      state: 'Punjab',
      district: '',
      soilTypeCode: 'loamy',
      typicalPh: 7.2,
      typicalOrganicMatter: 1.8,
      landUseNotes: 'Major wheat–rice rotation belt; alluvial Indo-Gangetic plains.',
      source: 'static-reference',
    },
    {
      state: 'Haryana',
      district: '',
      soilTypeCode: 'loamy',
      typicalPh: 7.4,
      typicalOrganicMatter: 1.6,
      landUseNotes: 'Alluvial soils; intensive cereal cultivation.',
      source: 'static-reference',
    },
    {
      state: 'Delhi',
      district: 'New Delhi',
      soilTypeCode: 'silty',
      typicalPh: 7.0,
      typicalOrganicMatter: 1.4,
      landUseNotes: 'Urban–peri-urban cultivation; variable organic inputs.',
      source: 'static-reference',
    },
    {
      state: 'Maharashtra',
      district: '',
      soilTypeCode: 'clay',
      typicalPh: 6.8,
      typicalOrganicMatter: 1.5,
      landUseNotes: 'Black cotton soils in rain-fed zones (regional average).',
      source: 'static-reference',
    },
    {
      state: 'Rajasthan',
      district: '',
      soilTypeCode: 'sandy',
      typicalPh: 7.8,
      typicalOrganicMatter: 0.9,
      landUseNotes: 'Arid–semi-arid sandy soils; irrigation-dependent farming.',
      source: 'static-reference',
    },
  ];

  for (const row of regions) {
    const district = row.district ?? '';
    await prisma.soilRegionReference.upsert({
      where: {
        state_district: { state: row.state, district: district || '' },
      },
      create: {
        state: row.state,
        district: district,
        soilTypeCode: row.soilTypeCode,
        typicalPh: row.typicalPh,
        typicalOrganicMatter: row.typicalOrganicMatter,
        landUseNotes: row.landUseNotes,
        source: row.source,
      },
      update: {
        soilTypeCode: row.soilTypeCode,
        typicalPh: row.typicalPh,
        typicalOrganicMatter: row.typicalOrganicMatter,
        landUseNotes: row.landUseNotes,
        source: row.source,
      },
    });
  }

  for (const crop of CROP_SEED_ROWS) {
    await prisma.cropReference.upsert({
      where: { code: crop.code },
      create: {
        code: crop.code,
        name: crop.name,
        nameHindi: crop.nameHindi,
        season: crop.season,
        durationDays: crop.durationDays,
        waterRequirement: crop.waterRequirement,
        soilTypes: crop.soilTypes,
        tempMin: crop.tempMin,
        tempMax: crop.tempMax,
        yieldKgPerAcre: crop.yieldKgPerAcre,
        mspPerQuintal: crop.mspPerQuintal,
        sowingStartMonth: crop.sowingStartMonth,
        sowingEndMonth: crop.sowingEndMonth,
        sowingStartDay: crop.sowingStartDay ?? 1,
        sowingEndDay: crop.sowingEndDay ?? 28,
      },
      update: {
        name: crop.name,
        nameHindi: crop.nameHindi,
        season: crop.season,
        durationDays: crop.durationDays,
        waterRequirement: crop.waterRequirement,
        soilTypes: crop.soilTypes,
        tempMin: crop.tempMin,
        tempMax: crop.tempMax,
        yieldKgPerAcre: crop.yieldKgPerAcre,
        mspPerQuintal: crop.mspPerQuintal,
        sowingStartMonth: crop.sowingStartMonth,
        sowingEndMonth: crop.sowingEndMonth,
        sowingStartDay: crop.sowingStartDay ?? 1,
        sowingEndDay: crop.sowingEndDay ?? 28,
      },
    });
  }

  const schemes = [
    {
      code: 'pm-kisan',
      name: 'PM Kisan Samman Nidhi',
      nameHindi: 'पीएम किसान सम्मान निधि',
      description: 'Direct income support of ₹6000 per year to eligible farmer families.',
      eligibility: ['Farmer families with cultivable land (as per scheme rules)'],
      benefits: ['₹6000/year in 3 instalments', 'Direct benefit transfer'],
      applicationProcess: ['Register via PM-Kisan portal or CSC', 'Aadhaar-linked bank account'],
      contactInfo: 'Toll-free: 155261 / 1800-180-1551',
    },
    {
      code: 'pmfby',
      name: 'Pradhan Mantri Fasal Bima Yojana',
      nameHindi: 'प्रधानमंत्री फसल बीमा योजना',
      description: 'Comprehensive crop insurance against natural risks.',
      eligibility: ['All farmers growing notified crops in notified areas'],
      benefits: ['Low farmer premium', 'Coverage for prevented sowing, mid-season adversity, harvest loss'],
      applicationProcess: ['Enrol via bank, CSC, or insurance intermediary before cutoff date'],
      contactInfo: 'https://pmfby.gov.in',
    },
    {
      code: 'kcc',
      name: 'Kisan Credit Card',
      nameHindi: 'किसान क्रेडिट कार्ड',
      description: 'Short-term credit for crop cultivation and allied activities.',
      eligibility: ['Farmers, tenant farmers, SHGs/JLGs engaged in agriculture'],
      benefits: ['Flexible credit limit', 'Interest subvention on timely repayment'],
      applicationProcess: ['Apply at commercial/cooperative/Rural bank branch'],
      contactInfo: 'Approach district lead bank / local branch',
    },
    {
      code: 'soil-health-card',
      name: 'Soil Health Card Scheme',
      nameHindi: 'मृदा स्वास्थ्य कार्ड',
      description: 'Soil testing and nutrient recommendations every 2 years.',
      eligibility: ['All farmers'],
      benefits: ['Lab-based soil test', 'Crop-wise fertilizer advisory'],
      applicationProcess: ['Contact Krishi Vigyan Kendra or state soil testing lab'],
      contactInfo: 'State agriculture department / KVK',
    },
  ];

  for (const s of schemes) {
    await prisma.governmentScheme.upsert({
      where: { code: s.code },
      create: s,
      update: s,
    });
  }

  const calendarRows = [
    { cropCode: 'wheat', season: 'rabi', monthDay: '10-15', title: 'Land preparation', titleHindi: 'भूमि तैयारी', description: 'Plough and level field; incorporate previous crop residue.', taskType: 'sowing', priority: 'high', sortOrder: 1 },
    { cropCode: 'wheat', season: 'rabi', monthDay: '10-25', title: 'Basal fertilizer', titleHindi: 'बेसल उर्वरक', description: 'Apply DAP/MOP as per soil test.', taskType: 'fertilizing', priority: 'high', sortOrder: 2 },
    { cropCode: 'wheat', season: 'rabi', monthDay: '11-05', title: 'Sowing window peak', titleHindi: 'बुवाई', description: 'Sow recommended varieties before mid-November where applicable.', taskType: 'sowing', priority: 'high', sortOrder: 3 },
    { cropCode: 'wheat', season: 'rabi', monthDay: '12-20', title: 'First irrigation', titleHindi: 'पहली सिंचाई', description: 'Critical irrigation after crown root initiation.', taskType: 'irrigation', priority: 'medium', sortOrder: 4 },
    { cropCode: 'wheat', season: 'rabi', monthDay: '03-15', title: 'Harvest readiness', titleHindi: 'कटाई', description: 'Harvest when grains hard and moisture ~20%.', taskType: 'harvesting', priority: 'high', sortOrder: 5 },
    { cropCode: 'rice', season: 'kharif', monthDay: '06-15', title: 'Nursery sowing', titleHindi: 'पौध तैयारी', description: 'Prepare puddled nursery beds.', taskType: 'sowing', priority: 'high', sortOrder: 1 },
    { cropCode: 'rice', season: 'kharif', monthDay: '07-01', title: 'Main field transplanting', titleHindi: 'रोपाई', description: 'Transplant 20–25 day old seedlings.', taskType: 'sowing', priority: 'high', sortOrder: 2 },
    { cropCode: 'rice', season: 'kharif', monthDay: '08-01', title: 'Weed management', titleHindi: 'निराई', description: 'Manual or chemical weed control as per local advice.', taskType: 'pest_control', priority: 'medium', sortOrder: 3 },
    { cropCode: 'rice', season: 'kharif', monthDay: '10-01', title: 'Harvest', titleHindi: 'कटाई', description: 'Drain field; harvest at maturity.', taskType: 'harvesting', priority: 'high', sortOrder: 4 },
    { cropCode: 'cotton', season: 'kharif', monthDay: '04-20', title: 'Field preparation', titleHindi: 'खेत तैयारी', description: 'Deep ploughing and bed preparation.', taskType: 'sowing', priority: 'high', sortOrder: 1 },
    { cropCode: 'cotton', season: 'kharif', monthDay: '05-01', title: 'Sowing', titleHindi: 'बुवाई', description: 'Use certified Bt/hybrids as per zone.', taskType: 'sowing', priority: 'high', sortOrder: 2 },
    { cropCode: 'cotton', season: 'kharif', monthDay: '07-15', title: 'Pink bollworm monitoring', titleHindi: 'कीट निगरानी', description: 'Scout squares/bolls; use pheromone traps.', taskType: 'pest_control', priority: 'high', sortOrder: 3 },
  ];

  await prisma.cropCalendarEntry.deleteMany({});
  await prisma.cropCalendarEntry.createMany({ data: calendarRows });

  const mandiCount = await prisma.mandiPriceCache.count();
  if (mandiCount === 0) {
    await prisma.mandiPriceCache.createMany({
      data: MANDI_REFERENCE_ROWS.map((r) => ({ ...r })),
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });