/**
 * ISRO Bhuvan publishes soil/land layers via OGC WMS/WMTS, not a REST point-query API.
 * We expose labelled static regional reference data from PostgreSQL (seeded from literature).
 */

import { prisma } from '../config/prisma.js';

export interface BhuvanSoilLandContext {
  source: 'static-reference' | 'bhuvan-wms';
  soilTypeCode: string;
  typicalPh: number;
  typicalOrganicMatter: number;
  landUseNotes: string;
  message: string;
}

export async function getLocationSoilLand(
  state: string,
  district?: string
): Promise<BhuvanSoilLandContext> {
  const normalizedDistrict = district?.trim() ?? '';

  const exact =
    normalizedDistrict.length > 0
      ? await prisma.soilRegionReference.findUnique({
          where: { state_district: { state, district: normalizedDistrict } },
        })
      : null;

  const region =
    exact ??
    (await prisma.soilRegionReference.findUnique({
      where: { state_district: { state, district: '' } },
    }));

  if (!region) {
    return {
      source: 'static-reference',
      soilTypeCode: 'loamy',
      typicalPh: 6.8,
      typicalOrganicMatter: 1.8,
      landUseNotes: 'No regional reference row for this state; using national loamy average.',
      message:
        'Bhuvan provides WMS thematic layers only (no public REST soil point API). Values are static-reference.',
    };
  }

  return {
    source: region.source as 'static-reference',
    soilTypeCode: region.soilTypeCode,
    typicalPh: region.typicalPh,
    typicalOrganicMatter: region.typicalOrganicMatter,
    landUseNotes: region.landUseNotes,
    message:
      'Bhuvan WMS is not queried at runtime; regional land/soil hints come from seeded static-reference data.',
  };
}