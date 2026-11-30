import { FarmerProfile, type IFarmerProfile, type ISoilSnapshot } from '../models/FarmerProfile.js';
import { AppError } from '../utils/AppError.js';

export interface FarmerDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: IFarmerProfile['location'];
  language: IFarmerProfile['language'];
  farmSize: number;
  experience: number;
  soil?: ISoilSnapshot;
  createdAt: Date;
}

export function toFarmerDto(profile: IFarmerProfile): FarmerDto {
  return {
    id: profile.userId,
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    location: profile.location,
    language: profile.language,
    farmSize: profile.farmSize,
    experience: profile.experience,
    soil: profile.soil,
    createdAt: profile.createdAt,
  };
}

export async function getProfileByUserId(userId: string): Promise<FarmerDto> {
  const profile = await FarmerProfile.findOne({ userId });
  if (!profile) {
    throw new AppError('Farmer profile not found', 404);
  }
  return toFarmerDto(profile);
}

export async function updateProfile(
  userId: string,
  updates: Partial<{
    name: string;
    phone: string;
    location: IFarmerProfile['location'];
    farmSize: number;
    experience: number;
    language: IFarmerProfile['language'];
    soil: ISoilSnapshot;
  }>
): Promise<FarmerDto> {
  const profile = await FarmerProfile.findOneAndUpdate(
    { userId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!profile) {
    throw new AppError('Farmer profile not found', 404);
  }
  return toFarmerDto(profile);
}

export async function deleteProfileByUserId(userId: string): Promise<void> {
  const result = await FarmerProfile.deleteOne({ userId });
  if (result.deletedCount === 0) {
    throw new AppError('Farmer profile not found', 404);
  }
}