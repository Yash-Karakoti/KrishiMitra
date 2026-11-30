// Core types for KrishiMitra Agricultural Advisory System

export interface Farmer {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: Location;
  language: 'en' | 'hi' | 'pa' | 'regional';
  farmSize: number; // in acres
  experience: number; // years
  soil?: SoilData;
  createdAt: Date;
}

export interface Location {
  state: string;
  district: string;
  village: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface SoilData {
  type: 'clay' | 'sandy' | 'loamy' | 'silty';
  ph: number;
  organicMatter: number; // percentage
  nutrients: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
  };
  moisture: number; // percentage
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  pressure: number;
  forecast: WeatherForecast[];
}

export interface WeatherForecast {
  date: Date;
  temperature: {
    min: number;
    max: number;
  };
  humidity: number;
  rainfall: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy';
}

export interface Crop {
  id: string;
  name: string;
  nameHindi: string;
  season: 'kharif' | 'rabi' | 'zaid' | 'all';
  duration: number; // days
  waterRequirement: 'low' | 'medium' | 'high';
  soilType: string[];
  temperatureRange: {
    min: number;
    max: number;
  };
  yield: number; // kg per acre
  marketPrice: number; // per kg (reference / MSP-derived)
  mspPerQuintal?: number;
}

export interface CropScoreBreakdown {
  soil: { weight: number; awarded: number; matched: boolean };
  temperature: { weight: number; awarded: number; matched: boolean; avgTemp?: number };
  season: { weight: number; awarded: number; matched: boolean };
  water: { weight: number; awarded: number; matched: boolean };
  price: { weight: number; awarded: number; matched: boolean; pricePerKg?: number };
  total: number;
}

export interface CropRecommendation {
  crop: Crop;
  score: number;
  scoreBreakdown?: CropScoreBreakdown;
  reasons: string[];
  sowingDate: Date;
  harvestingDate: Date;
  expectedYield: number;
  /** yield × price × farm area (not net profit) */
  estimatedRevenue: number;
  /** @deprecated use estimatedRevenue */
  estimatedProfit?: number;
}

export interface Disease {
  id: string;
  name: string;
  nameHindi: string;
  symptoms: string[];
  treatment: string[];
  prevention: string[];
  affectedCrops: string[];
}

export interface Pest {
  id: string;
  name: string;
  nameHindi: string;
  description: string;
  damage: string[];
  control: string[];
  affectedCrops: string[];
}

export interface MarketPrice {
  cropId: string;
  cropName: string;
  price: number;
  unit: 'kg' | 'quintal' | 'tonne';
  location: string;
  date: Date;
  trend: 'up' | 'down' | 'stable';
}

export interface AgriculturalTask {
  id: string;
  title: string;
  titleHindi: string;
  description: string;
  type: 'sowing' | 'fertilizing' | 'irrigation' | 'harvesting' | 'pest_control';
  dueDate: Date;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
}

export interface FinancialScheme {
  id: string;
  name: string;
  nameHindi: string;
  description: string;
  eligibility: string[];
  benefits: string[];
  applicationProcess: string[];
  contactInfo: string;
}

export interface Language {
  code: 'en' | 'hi' | 'pa' | 'regional';
  name: string;
  nameNative: string;
}

export interface SoilHealthAnalysis {
  overallScore: number;
  healthStatus: 'excellent' | 'good' | 'fair' | 'poor';
  recommendations: string[];
  improvements: string[];
}

export interface AppState {
  currentUser: Farmer | null;
  selectedLanguage: Language;
  currentLocation: Location | null;
  weatherData: WeatherData | null;
  soilData: SoilData | null;
  soilAnalysis: SoilHealthAnalysis | null;
  weatherAlerts: string[];
  irrigationRecommendations: string[];
  marketAlerts: string[];
  marketTrends: { commodity: string; percentChange: number; direction: string }[];
  cropRecommendations: CropRecommendation[];
  marketPrices: MarketPrice[];
  agriculturalTasks: AgriculturalTask[];
  diseases: Disease[];
  pests: Pest[];
  financialSchemes: FinancialScheme[];
  detectionHistory?: DetectionRecord[];
}

// Image-based detection types
export interface DetectionRecord {
  id: string;
  userId?: string;
  imageUrl: string; // object URL or remote URL
  thumbnailUrl?: string;
  cropType?: string;
  createdAt: Date;
  result: DetectionResult;
}

export interface DetectionResult {
  model: string; // e.g., 'gemini-1.5-flash'
  label: string; // normalized canonical label
  displayName: string; // human-friendly
  /** Model self-reported score — not a calibrated measurement */
  modelReportedConfidence: number;
  /** @deprecated use modelReportedConfidence */
  confidence?: number;
  category: 'pest' | 'disease' | 'nutrient_deficiency' | 'healthy' | 'unknown';
  pestInfo?: {
    scientificName?: string;
    overview?: string;
    prevention?: string[];
    treatment?: string[];
  };
}
