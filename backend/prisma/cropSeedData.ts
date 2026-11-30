/** Reference crops with approximate MSP (₹/quintal) — seed data, not live procurement rates. */

export type CropSeedRow = {
  code: string;
  name: string;
  nameHindi: string;
  season: 'kharif' | 'rabi' | 'zaid' | 'all';
  durationDays: number;
  waterRequirement: 'low' | 'medium' | 'high';
  soilTypes: string[];
  tempMin: number;
  tempMax: number;
  yieldKgPerAcre: number;
  mspPerQuintal: number;
  sowingStartMonth: number;
  sowingEndMonth: number;
  sowingStartDay?: number;
  sowingEndDay?: number;
};

export const CROP_SEED_ROWS: CropSeedRow[] = [
  { code: 'rice', name: 'Rice', nameHindi: 'चावल', season: 'kharif', durationDays: 120, waterRequirement: 'high', soilTypes: ['clay', 'loamy'], tempMin: 20, tempMax: 35, yieldKgPerAcre: 2800, mspPerQuintal: 2300, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'wheat', name: 'Wheat', nameHindi: 'गेहूं', season: 'rabi', durationDays: 140, waterRequirement: 'medium', soilTypes: ['loamy', 'sandy'], tempMin: 15, tempMax: 25, yieldKgPerAcre: 3800, mspPerQuintal: 2275, sowingStartMonth: 10, sowingEndMonth: 11 },
  { code: 'maize', name: 'Maize', nameHindi: 'मक्का', season: 'kharif', durationDays: 95, waterRequirement: 'medium', soilTypes: ['loamy', 'sandy'], tempMin: 18, tempMax: 32, yieldKgPerAcre: 2600, mspPerQuintal: 2090, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'bajra', name: 'Pearl Millet', nameHindi: 'बाजरा', season: 'kharif', durationDays: 85, waterRequirement: 'low', soilTypes: ['sandy', 'loamy'], tempMin: 20, tempMax: 35, yieldKgPerAcre: 1400, mspPerQuintal: 2500, sowingStartMonth: 6, sowingEndMonth: 8 },
  { code: 'jowar', name: 'Sorghum', nameHindi: 'ज्वार', season: 'kharif', durationDays: 100, waterRequirement: 'low', soilTypes: ['sandy', 'loamy'], tempMin: 22, tempMax: 35, yieldKgPerAcre: 1500, mspPerQuintal: 3180, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'cotton', name: 'Cotton', nameHindi: 'कपास', season: 'kharif', durationDays: 180, waterRequirement: 'medium', soilTypes: ['sandy', 'loamy'], tempMin: 21, tempMax: 32, yieldKgPerAcre: 500, mspPerQuintal: 6620, sowingStartMonth: 4, sowingEndMonth: 5 },
  { code: 'sugarcane', name: 'Sugarcane', nameHindi: 'गन्ना', season: 'all', durationDays: 365, waterRequirement: 'high', soilTypes: ['clay', 'loamy'], tempMin: 26, tempMax: 38, yieldKgPerAcre: 75000, mspPerQuintal: 340, sowingStartMonth: 2, sowingEndMonth: 3 },
  { code: 'soybean', name: 'Soybean', nameHindi: 'सोयाबीन', season: 'kharif', durationDays: 100, waterRequirement: 'medium', soilTypes: ['loamy', 'clay'], tempMin: 20, tempMax: 30, yieldKgPerAcre: 1200, mspPerQuintal: 4600, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'groundnut', name: 'Groundnut', nameHindi: 'मूंगफली', season: 'kharif', durationDays: 120, waterRequirement: 'medium', soilTypes: ['sandy', 'loamy'], tempMin: 22, tempMax: 32, yieldKgPerAcre: 1400, mspPerQuintal: 6377, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'mustard', name: 'Mustard', nameHindi: 'सरसों', season: 'rabi', durationDays: 110, waterRequirement: 'low', soilTypes: ['loamy', 'silty'], tempMin: 12, tempMax: 25, yieldKgPerAcre: 1100, mspPerQuintal: 5650, sowingStartMonth: 10, sowingEndMonth: 11 },
  { code: 'chana', name: 'Chickpea', nameHindi: 'चना', season: 'rabi', durationDays: 120, waterRequirement: 'low', soilTypes: ['loamy', 'silty'], tempMin: 15, tempMax: 28, yieldKgPerAcre: 1300, mspPerQuintal: 5440, sowingStartMonth: 10, sowingEndMonth: 11 },
  { code: 'masur', name: 'Lentil', nameHindi: 'मसूर', season: 'rabi', durationDays: 110, waterRequirement: 'low', soilTypes: ['loamy', 'silty'], tempMin: 15, tempMax: 27, yieldKgPerAcre: 800, mspPerQuintal: 6425, sowingStartMonth: 10, sowingEndMonth: 11 },
  { code: 'urad', name: 'Black Gram', nameHindi: 'उड़द', season: 'kharif', durationDays: 75, waterRequirement: 'medium', soilTypes: ['loamy', 'clay'], tempMin: 22, tempMax: 35, yieldKgPerAcre: 700, mspPerQuintal: 7400, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'moong', name: 'Green Gram', nameHindi: 'मूंग', season: 'zaid', durationDays: 65, waterRequirement: 'low', soilTypes: ['loamy', 'sandy'], tempMin: 22, tempMax: 35, yieldKgPerAcre: 600, mspPerQuintal: 8682, sowingStartMonth: 3, sowingEndMonth: 4 },
  { code: 'arhar', name: 'Pigeon Pea', nameHindi: 'अरहर', season: 'kharif', durationDays: 160, waterRequirement: 'medium', soilTypes: ['loamy', 'sandy'], tempMin: 20, tempMax: 35, yieldKgPerAcre: 900, mspPerQuintal: 7000, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'potato', name: 'Potato', nameHindi: 'आलू', season: 'rabi', durationDays: 100, waterRequirement: 'medium', soilTypes: ['sandy', 'loamy'], tempMin: 15, tempMax: 25, yieldKgPerAcre: 18000, mspPerQuintal: 0, sowingStartMonth: 10, sowingEndMonth: 11 },
  { code: 'onion', name: 'Onion', nameHindi: 'प्याज', season: 'rabi', durationDays: 120, waterRequirement: 'medium', soilTypes: ['loamy', 'silty'], tempMin: 15, tempMax: 30, yieldKgPerAcre: 12000, mspPerQuintal: 0, sowingStartMonth: 10, sowingEndMonth: 11 },
  { code: 'tomato', name: 'Tomato', nameHindi: 'टमाटर', season: 'zaid', durationDays: 90, waterRequirement: 'medium', soilTypes: ['loamy', 'silty'], tempMin: 18, tempMax: 32, yieldKgPerAcre: 15000, mspPerQuintal: 0, sowingStartMonth: 2, sowingEndMonth: 3 },
  { code: 'turmeric', name: 'Turmeric', nameHindi: 'हल्दी', season: 'kharif', durationDays: 280, waterRequirement: 'medium', soilTypes: ['loamy', 'clay'], tempMin: 20, tempMax: 32, yieldKgPerAcre: 9000, mspPerQuintal: 0, sowingStartMonth: 5, sowingEndMonth: 6 },
  { code: 'sesame', name: 'Sesame', nameHindi: 'तिल', season: 'kharif', durationDays: 90, waterRequirement: 'low', soilTypes: ['sandy', 'loamy'], tempMin: 22, tempMax: 35, yieldKgPerAcre: 500, mspPerQuintal: 7300, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'sunflower', name: 'Sunflower', nameHindi: 'सूरजमुखी', season: 'rabi', durationDays: 100, waterRequirement: 'medium', soilTypes: ['loamy', 'sandy'], tempMin: 18, tempMax: 30, yieldKgPerAcre: 800, mspPerQuintal: 7280, sowingStartMonth: 10, sowingEndMonth: 11 },
  { code: 'barley', name: 'Barley', nameHindi: 'जौ', season: 'rabi', durationDays: 120, waterRequirement: 'low', soilTypes: ['loamy', 'sandy'], tempMin: 12, tempMax: 22, yieldKgPerAcre: 2200, mspPerQuintal: 1900, sowingStartMonth: 10, sowingEndMonth: 11 },
  { code: 'jute', name: 'Jute', nameHindi: 'जूट', season: 'kharif', durationDays: 120, waterRequirement: 'high', soilTypes: ['clay', 'loamy'], tempMin: 24, tempMax: 35, yieldKgPerAcre: 2200, mspPerQuintal: 4750, sowingStartMonth: 3, sowingEndMonth: 4 },
  { code: 'ragi', name: 'Finger Millet', nameHindi: 'रागी', season: 'kharif', durationDays: 110, waterRequirement: 'medium', soilTypes: ['loamy', 'clay'], tempMin: 20, tempMax: 30, yieldKgPerAcre: 1800, mspPerQuintal: 3846, sowingStartMonth: 6, sowingEndMonth: 7 },
  { code: 'tea', name: 'Tea', nameHindi: 'चाय', season: 'all', durationDays: 1460, waterRequirement: 'high', soilTypes: ['loamy', 'silty'], tempMin: 18, tempMax: 28, yieldKgPerAcre: 2000, mspPerQuintal: 0, sowingStartMonth: 4, sowingEndMonth: 6 },
  { code: 'rubber', name: 'Rubber', nameHindi: 'रबर', season: 'all', durationDays: 2555, waterRequirement: 'high', soilTypes: ['loamy', 'clay'], tempMin: 22, tempMax: 35, yieldKgPerAcre: 1800, mspPerQuintal: 0, sowingStartMonth: 6, sowingEndMonth: 7 },
];