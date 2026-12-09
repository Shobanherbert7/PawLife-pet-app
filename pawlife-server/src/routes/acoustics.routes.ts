import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { acousticSchema, handleRouteError, parsePositiveIntId } from '../utils/validation';

const router = Router();

// GET acoustic classification events for a pet
router.get('/:petId', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.petId);
  if (!petId) {
    res.status(400).json({ error: 'Invalid petId parameter' });
    return;
  }

  try {
    const events = await prisma.acousticEvent.findMany({
      where: { petId },
      orderBy: { timestamp: 'desc' },
      take: 20,
    });
    res.json(events);
  } catch (error) {
    handleRouteError(res, 'Failed to fetch acoustic events', error);
  }
});

// LOG an acoustic mood event
router.post('/', async (req: Request, res: Response) => {
  try {
    const payload = acousticSchema.parse(req.body);

    const event = await prisma.acousticEvent.create({
      data: {
        petId: payload.petId,
        classification: payload.classification,
        confidence: payload.confidence,
        stressScore: payload.stressScore,
        bpmCorrelation: payload.bpmCorrelation,
        audioSnippet: payload.audioSnippet ?? null,
      },
    });

    res.status(201).json(event);
  } catch (error) {
    handleRouteError(res, 'Failed to record acoustic event', error);
  }
});

export default router;
