import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { broadcastEvent } from '../server';
import { handleRouteError, parsePositiveIntId, walkSchema } from '../utils/validation';

const router = Router();

// GET walk history for a pet
router.get('/:petId', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.petId);
  if (!petId) {
    res.status(400).json({ error: 'Invalid petId parameter' });
    return;
  }

  try {
    const walks = await prisma.walkSession.findMany({
      where: { petId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json(walks);
  } catch (error) {
    handleRouteError(res, 'Failed to fetch walk sessions', error);
  }
});

// LOG / SAVE a walk session (synced from Android phone or client)
router.post('/', async (req: Request, res: Response) => {
  try {
    const payload = walkSchema.parse(req.body);

    const startTime = payload.startTime ? new Date(payload.startTime) : new Date();
    const endTime = payload.endTime ? new Date(payload.endTime) : new Date();
    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
      res.status(400).json({ error: 'Invalid startTime or endTime date value' });
      return;
    }

    const walk = await prisma.walkSession.create({
      data: {
        petId: payload.petId,
        startTime,
        endTime,
        durationSeconds: payload.durationSeconds,
        distanceMeters: payload.distanceMeters,
        caloriesBurned: payload.caloriesBurned,
        routePointsJson: payload.routePointsJson
          ? typeof payload.routePointsJson === 'string'
            ? payload.routePointsJson
            : JSON.stringify(payload.routePointsJson)
          : null,
      },
    });

    console.log(`[Walk Sync] Saved walk for Pet #${walk.petId}: ${walk.distanceMeters}m in ${walk.durationSeconds}s`);

    broadcastEvent({
      type: 'NEW_WALK',
      data: {
        id: `walk_${walk.id}`,
        petId: walk.petId,
        date: new Date(walk.endTime).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          month: 'short',
          day: 'numeric',
        }),
        distanceMeters: Math.round(walk.distanceMeters),
        durationSeconds: walk.durationSeconds,
        calories: walk.caloriesBurned || Math.round(walk.distanceMeters * 0.05),
        source: 'ANDROID_ROOM_SYNC',
      },
    });

    res.status(201).json(walk);
  } catch (error) {
    handleRouteError(res, 'Failed to record walk', error);
  }
});

export default router;
