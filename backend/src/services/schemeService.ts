import { prisma } from '../config/prisma.js';

export async function listGovernmentSchemes() {
  const schemes = await prisma.governmentScheme.findMany({ orderBy: { name: 'asc' } });
  return {
    schemes: schemes.map((s) => ({
      id: s.code,
      name: s.name,
      nameHindi: s.nameHindi,
      description: s.description,
      eligibility: s.eligibility,
      benefits: s.benefits,
      applicationProcess: s.applicationProcess,
      contactInfo: s.contactInfo,
    })),
    source: 'postgresql-reference',
  };
}