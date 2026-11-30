import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IAdvisoryChat extends Document {
  userId: string;
  language: string;
  userMessage: string;
  assistantReply: string;
  provider: string;
  createdAt: Date;
  updatedAt: Date;
}

const advisoryChatSchema = new Schema<IAdvisoryChat>(
  {
    userId: { type: String, required: true, index: true },
    language: { type: String, required: true },
    userMessage: { type: String, required: true },
    assistantReply: { type: String, required: true },
    provider: { type: String, required: true },
  },
  { timestamps: true }
);

export const AdvisoryChatModel: Model<IAdvisoryChat> =
  mongoose.models.AdvisoryChat ??
  mongoose.model<IAdvisoryChat>('AdvisoryChat', advisoryChatSchema);