/** Soil health scoring ported from the former frontend soilService. */

export type SoilTexture = 'clay' | 'sandy' | 'loamy' | 'silty';

export interface SoilInput {
  type: SoilTexture;
  ph: number;
  organicMatter: number;
  nutrients: { nitrogen: number; phosphorus: number; potassium: number };
  moisture: number;
}

export interface SoilHealthResult {
  overallScore: number;
  healthStatus: 'excellent' | 'good' | 'fair' | 'poor';
  recommendations: string[];
  improvements: string[];
}

function analyzeNutrients(nutrients: SoilInput['nutrients']): number {
  let score = 0;

  if (nutrients.nitrogen >= 40 && nutrients.nitrogen <= 60) score += 10;
  else if (nutrients.nitrogen >= 30 && nutrients.nitrogen <= 70) score += 7;
  else score += 3;

  if (nutrients.phosphorus >= 20 && nutrients.phosphorus <= 40) score += 10;
  else if (nutrients.phosphorus >= 15 && nutrients.phosphorus <= 50) score += 7;
  else score += 3;

  if (nutrients.potassium >= 150 && nutrients.potassium <= 250) score += 10;
  else if (nutrients.potassium >= 120 && nutrients.potassium <= 300) score += 7;
  else score += 3;

  return score;
}

export function analyzeSoilHealth(soilData: SoilInput): SoilHealthResult {
  let score = 0;
  const recommendations: string[] = [];
  const improvements: string[] = [];

  if (soilData.ph >= 6.0 && soilData.ph <= 7.5) score += 25;
  else if (soilData.ph >= 5.5 && soilData.ph <= 8.0) {
    score += 15;
    recommendations.push('pH level is acceptable but not optimal');
  } else {
    score += 5;
    recommendations.push('pH level needs adjustment');
    if (soilData.ph < 6.0) improvements.push('Add lime to increase pH');
    else improvements.push('Add sulfur or organic matter to decrease pH');
  }

  if (soilData.organicMatter >= 3.0) score += 25;
  else if (soilData.organicMatter >= 2.0) score += 20;
  else if (soilData.organicMatter >= 1.0) {
    score += 10;
    recommendations.push('Organic matter content is low');
    improvements.push('Add compost, manure, or green manure');
  } else {
    score += 5;
    recommendations.push('Organic matter content is very low');
    improvements.push('Urgent: Add organic matter through composting');
  }

  const nutrientScore = analyzeNutrients(soilData.nutrients);
  score += nutrientScore;
  if (nutrientScore < 20) {
    recommendations.push('Nutrient levels are inadequate');
    improvements.push('Apply balanced NPK fertilizer');
  }

  if (soilData.moisture >= 50 && soilData.moisture <= 80) score += 20;
  else if (soilData.moisture >= 40 && soilData.moisture <= 90) {
    score += 15;
    recommendations.push('Soil moisture needs attention');
  } else {
    score += 5;
    recommendations.push('Soil moisture is problematic');
    if (soilData.moisture < 40) improvements.push('Improve irrigation and water retention');
    else improvements.push('Improve drainage to prevent waterlogging');
  }

  let healthStatus: SoilHealthResult['healthStatus'];
  if (score >= 80) healthStatus = 'excellent';
  else if (score >= 60) healthStatus = 'good';
  else if (score >= 40) healthStatus = 'fair';
  else healthStatus = 'poor';

  return {
    overallScore: Math.round(score),
    healthStatus,
    recommendations,
    improvements,
  };
}