import { analyzePlantImage } from '../providers/geminiVisionProvider.js';
import { DetectionRecordModel, type IDetectionResultEmbedded } from '../models/DetectionRecord.js';

function toApiResult(
  parsed: Awaited<ReturnType<typeof analyzePlantImage>>
): IDetectionResultEmbedded {
  return {
    model: parsed.rawModel,
    label: parsed.canonical,
    displayName: parsed.displayName,
    modelReportedConfidence: parsed.confidence,
    category:
      parsed.category === 'disease'
        ? 'disease'
        : parsed.category === 'pest'
          ? 'pest'
          : parsed.category === 'nutrient_deficiency'
            ? 'nutrient_deficiency'
            : parsed.category === 'healthy'
              ? 'healthy'
              : 'unknown',
    pestInfo: {
      scientificName: parsed.scientificName,
      overview: parsed.overview,
      prevention: parsed.prevention,
      treatment: parsed.treatment,
    },
  };
}

export async function detectAndStore(
  userId: string,
  file: Express.Multer.File,
  cropType?: string
) {
  const analysis = await analyzePlantImage(file.buffer, file.mimetype, cropType);
  const result = toApiResult(analysis);

  const doc = await DetectionRecordModel.create({
    userId,
    cropType,
    imageMimeType: file.mimetype,
    result,
  });

  return {
    id: String(doc._id),
    userId,
    cropType,
    createdAt: doc.createdAt,
    result,
  };
}

export async function listDetections(userId: string, limit = 50) {
  const rows = await DetectionRecordModel.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit);

  return rows.map((doc) => ({
    id: String(doc._id),
    userId: doc.userId,
    cropType: doc.cropType,
    imageMimeType: doc.imageMimeType,
    createdAt: doc.createdAt,
    result: doc.result,
  }));
}