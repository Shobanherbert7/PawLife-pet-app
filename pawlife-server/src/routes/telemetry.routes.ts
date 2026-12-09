import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { broadcastEvent } from '../server';
import { handleRouteError, parsePositiveIntId, telemetrySchema } from '../utils/validation';

const router = Router();

const DEFAULT_GEOFENCE = {
  centerLat: 13.0827,
  centerLng: 80.2707,
  radiusKm: 0.5,
};

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function resolvePetGeofence(petId: number) {
  const pet = await prisma.pet.findUnique({
    where: { id: petId },
    select: { id: true, safeLat: true, safeLng: true, safeRadiusKm: true },
  });
  return {
    exists: Boolean(pet),
    centerLat: pet?.safeLat ?? DEFAULT_GEOFENCE.centerLat,
    centerLng: pet?.safeLng ?? DEFAULT_GEOFENCE.centerLng,
    radiusKm: pet?.safeRadiusKm ?? DEFAULT_GEOFENCE.radiusKm,
  };
}

// GET latest collar telemetry for a pet
router.get('/latest/:petId', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.petId);
  if (!petId) {
    res.status(400).json({ error: 'Invalid petId parameter' });
    return;
  }

  try {
    const geofence = await resolvePetGeofence(petId);
    const latest = await prisma.telemetryLog.findFirst({
      where: { petId },
      orderBy: { timestamp: 'desc' },
    });

    if (!latest) {
      res.json({
        petId,
        bpm: 82,
        bodyTemp: 38.5,
        steps: 2450,
        battery: 92,
        latitude: geofence.centerLat,
        longitude: geofence.centerLng,
        isSafe: true,
        timestamp: new Date().toISOString(),
        distanceFromHomeMeters: 0,
        safeRadiusMeters: Math.round(geofence.radiusKm * 1000),
      });
      return;
    }

    const distKm = getDistanceKm(
      geofence.centerLat,
      geofence.centerLng,
      latest.latitude,
      latest.longitude
    );

    res.json({
      ...latest,
      distanceFromHomeMeters: Math.round(distKm * 1000),
      safeRadiusMeters: Math.round(geofence.radiusKm * 1000),
    });
  } catch (error) {
    handleRouteError(res, 'Failed to fetch telemetry', error);
  }
});

// GET telemetry history (last 50 pings)
router.get('/history/:petId', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.petId);
  if (!petId) {
    res.status(400).json({ error: 'Invalid petId parameter' });
    return;
  }

  try {
    const history = await prisma.telemetryLog.findMany({
      where: { petId },
      orderBy: { timestamp: 'desc' },
      take: 50,
    });
    res.json(history);
  } catch (error) {
    handleRouteError(res, 'Failed to fetch telemetry history', error);
  }
});

// POST collar reading
router.post('/', async (req: Request, res: Response) => {
  try {
    const payload = telemetrySchema.parse(req.body);
    const geofence = await resolvePetGeofence(payload.petId);
    if (!geofence.exists) {
      res.status(404).json({ error: `Pet #${payload.petId} not found` });
      return;
    }

    const lat = payload.latitude ?? geofence.centerLat;
    const lng = payload.longitude ?? geofence.centerLng;
    const distKm = getDistanceKm(geofence.centerLat, geofence.centerLng, lat, lng);
    const isSafe = distKm <= geofence.radiusKm;

    const log = await prisma.telemetryLog.create({
      data: {
        petId: payload.petId,
        bpm: payload.bpm,
        bodyTemp: payload.bodyTemp,
        steps: payload.steps,
        battery: payload.battery,
        latitude: lat,
        longitude: lng,
        isSafe,
      },
    });

    broadcastEvent({
      type: isSafe ? 'COLLAR_TELEMETRY' : 'GEOFENCE_BREACH',
      data: {
        petId: log.petId,
        heartRateBpm: log.bpm,
        temperature: log.bodyTemp,
        stepCount: log.steps,
        batteryLevel: log.battery,
        latitude: log.latitude,
        longitude: log.longitude,
        isSafe,
        distanceFromHomeMeters: Math.round(distKm * 1000),
      },
    });

    res.status(201).json({
      ...log,
      distanceFromHomeMeters: Math.round(distKm * 1000),
      safeRadiusMeters: Math.round(geofence.radiusKm * 1000),
      alert: isSafe ? null : 'SECURITY_ALERT: Pet has exited the safe perimeter!',
    });
  } catch (error) {
    handleRouteError(res, 'Failed to record telemetry', error);
  }
});

export default router;
