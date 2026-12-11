import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';

const DEFAULT_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'https://shobanherbert7.github.io',
  'https://pawlife-pet-app.vercel.app',
];

export function getAllowedOrigins(): string[] {
  const configured = process.env.CORS_ORIGIN?.trim();
  if (!configured) return DEFAULT_DEV_ORIGINS;
  return configured
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function isOriginAllowed(origin: string | undefined): boolean {
  // Allow non-browser clients (Android app, health probes, server-to-server) with no Origin header
  if (!origin) return true;
  const allowed = getAllowedOrigins();
  if (allowed.includes('*')) return true;
  if (allowed.includes(origin)) return true;
  if (process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return true;
  }
  return false;
}

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Enforces API key authentication on mutating requests when API_AUTH_REQUIRED=true.
 * Accepts either `x-api-key: <secret>` or `Authorization: Bearer <secret>`.
 */
export function requireWriteAuth(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }

  const authRequired = process.env.API_AUTH_REQUIRED === 'true';
  if (!authRequired) {
    next();
    return;
  }

  const expectedKey = process.env.API_SECRET_KEY?.trim();
  if (!expectedKey || expectedKey === 'change-me-to-a-strong-random-secret') {
    res.status(503).json({
      error: 'Server authentication is enabled but API_SECRET_KEY is not configured securely.',
    });
    return;
  }

  const headerKey = req.header('x-api-key')?.trim();
  const authHeader = req.header('authorization')?.trim();
  const bearerToken = authHeader?.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : undefined;

  const candidate = headerKey || bearerToken;
  if (!candidate || !timingSafeEquals(candidate, expectedKey)) {
    res.status(401).json({ error: 'Unauthorized: valid API key or bearer token required.' });
    return;
  }

  next();
}
