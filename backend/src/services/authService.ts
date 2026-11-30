import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma.js';
import { FarmerProfile } from '../models/FarmerProfile.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';
import { type FarmerDto, toFarmerDto } from './profileService.js';
import type { z } from 'zod';
import type { registerSchema } from '../validators/authSchemas.js';

type RegisterInput = z.infer<typeof registerSchema>;

const SALT_ROUNDS = 10;

export interface AuthResult {
  message: string;
  token: string;
  farmer: FarmerDto;
}

export async function registerUser(data: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new AppError('A farmer with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
    },
  });

  const profile = await FarmerProfile.create({
    userId: user.id,
    name: data.name,
    email: data.email,
    phone: data.phone,
    location: data.location,
    farmSize: data.farmSize,
    experience: data.experience,
    language: data.language,
  });

  const token = signToken({ userId: user.id, email: user.email });

  return {
    message: 'Registration successful! Welcome to KrishiMitra.',
    token,
    farmer: toFarmerDto(profile),
  };
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('No farmer found with this email address', 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError('Invalid email or password', 401);
  }

  const profile = await FarmerProfile.findOne({ userId: user.id });
  if (!profile) {
    throw new AppError('Farmer profile not found', 404);
  }

  const token = signToken({ userId: user.id, email: user.email });

  return {
    message: 'Login successful!',
    token,
    farmer: toFarmerDto(profile),
  };
}

export async function deleteUserAccount(userId: string): Promise<void> {
  await FarmerProfile.deleteOne({ userId });
  await prisma.user.delete({ where: { id: userId } });
}