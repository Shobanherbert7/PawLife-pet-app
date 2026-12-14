import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import dotenv from 'dotenv';

import { prisma } from './lib/prisma';
import {
  isOriginAllowed,
  requireAdminApi,
  requireWriteAuth,
  resolveAuthPrincipal,
  securityHeaders,
} from './middleware/auth';
import healthRoutes from './routes/health.routes';
import petsRoutes from './routes/pets.routes';
import telemetryRoutes from './routes/telemetry.routes';
import feedingRoutes from './routes/feeding.routes';
import familyRoutes from './routes/family.routes';
import acousticsRoutes from './routes/acoustics.routes';
import communityRoutes from './routes/community.routes';
import walksRoutes from './routes/walks.routes';
import dbRoutes, { renderDatabaseUiHtml } from './routes/db.routes';
import authRoutes from './routes/auth.routes';
import { renderBackendUiHtml } from './utils/backendUi';
import { renderLoginUiHtml } from './utils/loginUi';
import { startTelemetrySimulator } from './services/telemetrySimulator';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.set('trust proxy', 1);

// Middleware
app.use(securityHeaders);
app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
  })
);
app.use(express.json({ limit: '1mb' }));

// Public authentication endpoints (must precede write-auth guard while inheriting security headers & CORS)
app.use('/api/auth', authRoutes);
app.use('/api', requireWriteAuth);

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/pets', petsRoutes);
app.use('/api/telemetry', telemetryRoutes);
app.use('/api/feeding', feedingRoutes);
app.use('/api/family', familyRoutes);
app.use('/api/acoustics', acousticsRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/walks', walksRoutes);
app.use('/api/db', requireAdminApi, dbRoutes);

async function hasAdminPageAccess(req: Request): Promise<boolean> {
  if (process.env.API_AUTH_REQUIRED !== 'true') {
    return true;
  }
  const principal = await resolveAuthPrincipal(req);
  return principal.authenticated && principal.isAdmin;
}

// Hosted read-only Database Explorer UI (Admin login required when API_AUTH_REQUIRED=true)
app.get('/db', async (req: Request, res: Response) => {
  if (!(await hasAdminPageAccess(req))) {
    res.redirect('/login?next=/db');
    return;
  }
  res.type('html').send(renderDatabaseUiHtml());
});

// Dedicated Backend Admin Login UI
app.get('/login', (_req: Request, res: Response) => {
  res.type('html').send(renderLoginUiHtml());
});

// Dedicated Backend Control Center UI route (Admin login required when API_AUTH_REQUIRED=true)
app.get('/backend', async (req: Request, res: Response) => {
  if (!(await hasAdminPageAccess(req))) {
    res.redirect('/login?next=/backend');
    return;
  }
  const host = req.get('host') || `localhost:${PORT}`;
  const isSecure = req.secure || req.get('x-forwarded-proto') === 'https';
  const wsProtocol = isSecure ? 'wss' : 'ws';

  res.type('html').send(
    renderBackendUiHtml({
      environment: process.env.NODE_ENV || 'development',
      authEnabled: process.env.API_AUTH_REQUIRED === 'true',
      wsUrl: `${wsProtocol}://${host}`,
    })
  );
});

// Root Index route (redirects unauthenticated browsers to /login; serves JSON API metadata to fetch/curl clients)
app.get('/', async (req: Request, res: Response) => {
  const host = req.get('host') || `localhost:${PORT}`;
  const isSecure = req.secure || req.get('x-forwarded-proto') === 'https';
  const wsProtocol = isSecure ? 'wss' : 'ws';
  const wsUrl = `${wsProtocol}://${host}`;
  const authEnabled = process.env.API_AUTH_REQUIRED === 'true';
  const environment = process.env.NODE_ENV || 'development';

  if (req.query.format !== 'json' && req.headers.accept?.includes('text/html')) {
    if (!(await hasAdminPageAccess(req))) {
      res.redirect('/login?next=/backend');
      return;
    }
    res.type('html').send(renderBackendUiHtml({ environment, authEnabled, wsUrl }));
    return;
  }

  res.json({
    message: 'PawLife Dedicated Backend Engine & Database API is running',
    version: '1.1.0',
    environment,
    authEnabled,
    documentation: {
      health: '/api/health',
      pets: '/api/pets',
      telemetry: '/api/telemetry/latest/1',
      feeding: '/api/feeding/1',
      family: '/api/family/1',
      acoustics: '/api/acoustics/1',
      walks: '/api/walks/1',
      community: '/api/community/posts',
      dbOverview: '/api/db/overview',
      dbUi: '/db',
      backendUi: '/backend',
      loginUi: '/login',
      authSession: '/api/auth/session',
      ws: wsUrl,
    },
  });
});

// Unknown API route handler
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Global error fallback (CORS / malformed JSON / unexpected errors)
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err.message.startsWith('CORS policy blocked')) {
    res.status(403).json({ error: err.message });
    return;
  }
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Malformed JSON request body' });
    return;
  }
  console.error('[Server Unhandled Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Create HTTP & WebSocket Server
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

wss.on('connection', (ws: WebSocket) => {
  console.log('[WebSocket] Client connected for live telemetry streaming.');

  ws.send(
    JSON.stringify({
      type: 'CONNECTION_ESTABLISHED',
      message: 'Connected to PawLife Real-time Telemetry Engine',
      timestamp: new Date().toISOString(),
    })
  );

  ws.on('message', (message: Buffer | string) => {
    try {
      const data = JSON.parse(message.toString());
      console.log('[WebSocket] Received message:', data);
    } catch {
      console.warn('[WebSocket] Ignored invalid JSON client frame');
    }
  });

  ws.on('close', () => {
    console.log('[WebSocket] Client disconnected.');
  });
});

export function broadcastEvent(event: unknown): void {
  try {
    const payload = JSON.stringify(event);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  } catch (err) {
    console.error('[WebSocket Broadcast Error]', err);
  }
}

const stopSimulator = startTelemetrySimulator(wss);

server.listen(PORT, () => {
  console.log('=======================================================');
  console.log(`🚀 PawLife Backend Server running on port ${PORT}`);
  console.log(`🩺 Health check available at /api/health`);
  console.log('=======================================================');
});

async function shutdown(signal: string): Promise<void> {
  console.log(`\n[Shutdown] Received ${signal}, closing server cleanly...`);
  stopSimulator();
  wss.close();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

export default app;
