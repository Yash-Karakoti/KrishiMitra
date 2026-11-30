import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IDetectionResultEmbedded {
  model: string;
  label: string;
  displayName: string;
  modelReportedConfidence: number;
  category: 'pest' | 'disease' | 'nutrient_deficiency' | 'healthy' | 'unknown';
  pestInfo?: {
    scientificName?: string;
    overview?: string;
    prevention?: string[];
    treatment?: string[];
  };
}

export interface IDetectionRecord extends Document {
  userId: string;
  cropType?: string;
  imageMimeType?: string;
  result: IDetectionResultEmbedded;
  createdAt: Date;
  updatedAt: Date;
}

const detectionResultSchema = new Schema<IDetectionResultEmbedded>(
  {
    model: { type: String, required: true },
    label: { type: String, required: true },
    displayName: { type: String, required: true },
    modelReportedConfidence: { type: Number, required: true },
    category: {
      type: String,
      enum: ['pest', 'disease', 'nutrient_deficiency', 'healthy', 'unknown'],
      default: 'unknown',
    },
    pestInfo: {
      scientificName: String,
      overview: String,
      prevention: [String],
      treatment: [String],
    },
  },
  { _id: false }
);

const detectionRecordSchema = new Schema<IDetectionRecord>(
  {
    userId: { type: String, required: true, index: true },
    cropType: String,
    imageMimeType: String,
    result: { type: detectionResultSchema, required: true },
  },
  { timestamps: true }
);

export const DetectionRecordModel: Model<IDetectionRecord> =
  mongoose.models.DetectionRecord ??
  mongoose.model<IDetectionRecord>('DetectionRecord', detectionRecordSchema);