import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import {
  createPetSchema,
  geofenceUpdateSchema,
  handleRouteError,
  parsePositiveIntId,
  updatePetSchema,
} from '../utils/validation';

const router = Router();

// GET all active pets
router.get('/', async (_req: Request, res: Response) => {
  try {
    const pets = await prisma.pet.findMany({
      where: { isActive: true },
      include: {
        telemetry: {
          take: 1,
          orderBy: { timestamp: 'desc' },
        },
      },
      orderBy: { name: 'asc' },
    });
    res.json(pets);
  } catch (error) {
    handleRouteError(res, 'Failed to retrieve pets', error);
  }
});

// GET pet by ID with detailed health history
router.get('/:id', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.id);
  if (!petId) {
    res.status(400).json({ error: 'Invalid pet ID' });
    return;
  }

  try {
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
      include: {
        telemetry: { take: 10, orderBy: { timestamp: 'desc' } },
        feedings: { take: 10, orderBy: { fedAt: 'desc' } },
        weights: { take: 10, orderBy: { recordedAt: 'desc' } },
        medications: { where: { isCompleted: false }, orderBy: { nextDue: 'asc' } },
        familyTeam: true,
      },
    });

    if (!pet || !pet.isActive) {
      res.status(404).json({ error: 'Pet not found' });
      return;
    }
    res.json(pet);
  } catch (error) {
    handleRouteError(res, 'Failed to retrieve pet', error);
  }
});

// CREATE a new pet profile + initial telemetry
router.post('/', async (req: Request, res: Response) => {
  try {
    const payload = createPetSchema.parse(req.body);

    const newPet = await prisma.$transaction(async (tx) => {
      const created = await tx.pet.create({
        data: {
          name: payload.name,
          breed: payload.breed,
          species: payload.species,
          weight: payload.weight,
          photoUrl: payload.photoUrl ?? 'https://images.unsplash.com/photo-1552053831-71594a27632d',
          microchipId: payload.microchipId ?? null,
          ownerId: payload.ownerId ?? null,
          safeLat: payload.safeLat ?? 13.0827,
          safeLng: payload.safeLng ?? 80.2707,
          safeRadiusKm: payload.safeRadiusKm ?? 0.5,
        },
      });

      await tx.telemetryLog.create({
        data: {
          petId: created.id,
          bpm: 84,
          bodyTemp: 38.6,
          steps: 1240,
          battery: 98,
          latitude: created.safeLat,
          longitude: created.safeLng,
          isSafe: true,
        },
      });

      return created;
    });

    res.status(201).json(newPet);
  } catch (error) {
    handleRouteError(res, 'Failed to create pet', error);
  }
});

// UPDATE a pet profile
router.put('/:id', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.id);
  if (!petId) {
    res.status(400).json({ error: 'Invalid pet ID' });
    return;
  }

  try {
    const payload = updatePetSchema.parse(req.body);
    const updated = await prisma.pet.update({
      where: { id: petId },
      data: payload,
    });
    res.json(updated);
  } catch (error) {
    handleRouteError(res, 'Failed to update pet', error);
  }
});

// UPDATE per-pet safe geofence perimeter
router.put('/:id/geofence', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.id);
  if (!petId) {
    res.status(400).json({ error: 'Invalid pet ID' });
    return;
  }

  try {
    const payload = geofenceUpdateSchema.parse(req.body);
    const updated = await prisma.pet.update({
      where: { id: petId },
      data: {
        safeLat: payload.safeLat,
        safeLng: payload.safeLng,
        safeRadiusKm: payload.safeRadiusKm,
      },
      select: {
        id: true,
        name: true,
        safeLat: true,
        safeLng: true,
        safeRadiusKm: true,
      },
    });
    res.json(updated);
  } catch (error) {
    handleRouteError(res, 'Failed to update pet geofence', error);
  }
});

// SOFT DELETE a pet profile
router.delete('/:id', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.id);
  if (!petId) {
    res.status(400).json({ error: 'Invalid pet ID' });
    return;
  }

  try {
    await prisma.pet.update({
      where: { id: petId },
      data: { isActive: false },
    });
    res.json({ success: true, message: 'Pet marked inactive' });
  } catch (error) {
    handleRouteError(res, 'Failed to delete pet', error);
  }
});

export default router;
