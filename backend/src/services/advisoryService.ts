import { FarmerProfile } from '../models/FarmerProfile.js';
import { AdvisoryChatModel } from '../models/AdvisoryChat.js';
import { generateAdvisory, type AdvisoryLanguage } from '../providers/advisoryLlmProvider.js';
import { AppError } from '../utils/AppError.js';
import type { SoilInput } from '../domain/soilAnalysis.js';

export interface AdvisoryContextInput {
  location?: {
    state: string;
    district: string;
    village?: string;
    coordinates?: { lat: number; lng: number };
  };
  weather?: {
    temperature?: number;
    rainfall?: number;
    humidity?: number;
  };
  soil?: SoilInput;
}

export async function chatAdvisory(
  userId: string,
  message: string,
  language: AdvisoryLanguage,
  context?: AdvisoryContextInput
) {
  const profile = await FarmerProfile.findOne({ userId });
  if (!profile) {
    throw new AppError('Farmer profile not found', 404);
  }

  const mergedContext = {
    farmer: {
      name: profile.name,
      farmSize: profile.farmSize,
      experience: profile.experience,
      language: profile.language,
    },
    location: context?.location ?? profile.location,
    weather: context?.weather,
    soil: context?.soil ?? profile.soil,
  };

  const userContent = `${message.trim()}\n\nFarmer context (JSON): ${JSON.stringify(mergedContext)}`;
  const { reply, provider } = await generateAdvisory(language, userContent);

  await AdvisoryChatModel.create({
    userId,
    language,
    userMessage: message,
    assistantReply: reply,
    provider,
  });

  return { reply, provider, language };
}

export async function listChats(userId: string, limit = 30) {
  const rows = await AdvisoryChatModel.find({ userId }).sort({ createdAt: -1 }).limit(limit);
  return rows.map((r) => ({
    id: String(r._id),
    language: r.language,
    userMessage: r.userMessage,
    assistantReply: r.assistantReply,
    provider: r.provider,
    createdAt: r.createdAt,
  }));
}