import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const dbUrl = process.env.DATABASE_URL || '';
    const dbLabel = dbUrl.startsWith('postgres') ? 'connected (PostgreSQL / Prisma)' : 'connected (SQLite / Prisma)';

    res.json({
      status: 'healthy',
      service: 'PawLife Dedicated Backend Engine',
      version: '1.1.0',
      timestamp: new Date().toISOString(),
      database: dbLabel,
      uptimeSeconds: Math.floor(process.uptime()),
    });
  } catch (error) {
    res.status(503).json({
      status: 'degraded',
      service: 'PawLife Dedicated Backend Engine',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown database error',
    });
  }
});

export default router;
