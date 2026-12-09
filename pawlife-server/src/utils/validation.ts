import { Response } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';

export function parsePositiveIntId(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function handleRouteError(res: Response, fallbackMessage: string, error: unknown): void {
  if (error instanceof z.ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      issues: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') {
      res.status(404).json({ error: 'Requested record was not found' });
      return;
    }
    if (error.code === 'P2003') {
      res.status(400).json({ error: 'Referenced pet or user does not exist' });
      return;
    }
    if (error.code === 'P2002') {
      res.status(409).json({ error: 'A record with those unique details already exists' });
      return;
    }
  }

  console.error(`[API Error] ${fallbackMessage}:`, error);
  res.status(500).json({
    error: fallbackMessage,
    ...(process.env.NODE_ENV === 'development' && error instanceof Error
      ? { detail: error.message }
      : {}),
  });
}

export const createPetSchema = z.object({
  name: z.string().trim().min(1).max(80),
  breed: z.string().trim().min(1).max(80),
  species: z.string().trim().min(1).max(40).default('Dog'),
  weight: z.coerce.number().positive().max(200).default(5.0),
  photoUrl: z.string().url().optional().nullable(),
  microchipId: z.string().trim().max(64).optional().nullable(),
  ownerId: z.string().trim().min(1).optional().nullable(),
  safeLat: z.coerce.number().min(-90).max(90).optional(),
  safeLng: z.coerce.number().min(-180).max(180).optional(),
  safeRadiusKm: z.coerce.number().positive().max(100).optional(),
});

export const updatePetSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    breed: z.string().trim().min(1).max(80).optional(),
    species: z.string().trim().min(1).max(40).optional(),
    weight: z.coerce.number().positive().max(200).optional(),
    photoUrl: z.string().url().optional().nullable(),
    microchipId: z.string().trim().max(64).optional().nullable(),
    safeLat: z.coerce.number().min(-90).max(90).optional(),
    safeLng: z.coerce.number().min(-180).max(180).optional(),
    safeRadiusKm: z.coerce.number().positive().max(100).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one updatable field is required',
  });

export const geofenceUpdateSchema = z.object({
  safeLat: z.coerce.number().min(-90).max(90),
  safeLng: z.coerce.number().min(-180).max(180),
  safeRadiusKm: z.coerce.number().positive().max(100).default(0.5),
});

export const telemetrySchema = z.object({
  petId: z.coerce.number().int().positive().default(1),
  bpm: z.coerce.number().int().min(20).max(300).default(80),
  bodyTemp: z.coerce.number().min(30).max(45).default(38.5),
  steps: z.coerce.number().int().min(0).max(500000).default(0),
  battery: z.coerce.number().int().min(0).max(100).default(100),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
});

export const feedingSchema = z.object({
  petId: z.coerce.number().int().positive(),
  foodName: z.string().trim().min(1).max(150),
  portionGrams: z.coerce.number().positive().max(10000).default(150.0),
  calories: z.coerce.number().int().nonnegative().max(20000).optional().nullable(),
});

export const walkSchema = z.object({
  petId: z.coerce.number().int().positive().default(1),
  startTime: z.union([z.string(), z.number()]).optional(),
  endTime: z.union([z.string(), z.number()]).optional(),
  durationSeconds: z.coerce.number().int().min(0).max(86400).default(0),
  distanceMeters: z.coerce.number().min(0).max(200000).default(0),
  caloriesBurned: z.coerce.number().int().min(0).max(50000).default(0),
  routePointsJson: z.union([z.string(), z.array(z.any())]).optional().nullable(),
});

export const familyMemberSchema = z.object({
  petId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1).max(80),
  role: z.string().trim().min(1).max(80),
  avatarEmoji: z.string().trim().min(1).max(16).default('👩'),
});

export const acousticSchema = z.object({
  petId: z.coerce.number().int().positive().default(1),
  classification: z.string().trim().min(1).max(80).default('Playful Bark'),
  confidence: z.coerce.number().min(0).max(1).default(0.92),
  stressScore: z.coerce.number().int().min(0).max(100).default(20),
  bpmCorrelation: z.coerce.number().int().min(20).max(300).default(84),
  audioSnippet: z.string().trim().max(500).optional().nullable(),
});

export const communityPostSchema = z.object({
  authorName: z.string().trim().min(1).max(80),
  authorAvatar: z.string().trim().min(1).max(16).default('🐕'),
  content: z.string().trim().min(1).max(2000),
  imageUrl: z.string().url().optional().nullable(),
});
