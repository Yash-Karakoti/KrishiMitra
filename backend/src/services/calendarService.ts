import { prisma } from '../config/prisma.js';

export async function getCropCalendar(cropCode: string, season: string) {
  const entries = await prisma.cropCalendarEntry.findMany({
    where: { cropCode: cropCode.toLowerCase(), season: season.toLowerCase() },
    orderBy: [{ sortOrder: 'asc' }, { monthDay: 'asc' }],
  });

  return {
    cropCode: cropCode.toLowerCase(),
    season: season.toLowerCase(),
    entries,
    source: entries.length > 0 ? 'postgresql-reference' : 'empty',
  };
}