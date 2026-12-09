import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { broadcastEvent } from '../server';
import { feedingSchema, handleRouteError, parsePositiveIntId } from '../utils/validation';

const router = Router();

// GET all feeding logs for a pet
router.get('/:petId', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.petId);
  if (!petId) {
    res.status(400).json({ error: 'Invalid petId parameter' });
    return;
  }

  try {
    const logs = await prisma.feedingLog.findMany({
      where: { petId },
      orderBy: { fedAt: 'desc' },
      take: 20,
    });
    res.json(logs);
  } catch (error) {
    handleRouteError(res, 'Failed to fetch feeding logs', error);
  }
});

// LOG a feeding event
router.post('/', async (req: Request, res: Response) => {
  try {
    const payload = feedingSchema.parse(req.body);

    const log = await prisma.feedingLog.create({
      data: {
        petId: payload.petId,
        foodName: payload.foodName,
        portionGrams: payload.portionGrams,
        calories: payload.calories ?? null,
      },
    });

    broadcastEvent({
      type: 'NEW_FEEDING',
      data: {
        id: `feed_${log.id}`,
        petId: log.petId,
        name: log.foodName,
        portion: Math.round(log.portionGrams),
        calories: log.calories || Math.round(log.portionGrams * 3.5),
        time: 'Just now',
        fedAt: new Date(log.fedAt).getTime(),
        source: 'ANDROID_ROOM_SYNC',
      },
    });

    res.status(201).json(log);
  } catch (error) {
    handleRouteError(res, 'Failed to log feeding', error);
  }
});

export default router;
