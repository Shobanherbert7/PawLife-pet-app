import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { BACKEND_SESSION_COOKIE, resolveAuthPrincipal } from '../middleware/auth';
import { handleRouteError } from '../utils/validation';

const router = Router();

const DEFAULT_FIREBASE_WEB_API_KEY = 'AIzaSyCNgrcU2tWoTf2IjSaGiBtmPvReSNzAwcw';

const passwordLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

const apiKeyLoginSchema = z.object({
  apiKey: z.string().trim().min(1, 'API key is required'),
});

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isSecure = req.secure || req.get('x-forwarded-proto') === 'https';
  res.cookie(BACKEND_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: isSecure,
    path: '/',
    maxAge: 60 * 60 * 1000,
  });
}

function formatIdentityError(code: string | undefined): { status: number; message: string } {
  switch (code) {
    case 'INVALID_LOGIN_CREDENTIALS':
    case 'INVALID_PASSWORD':
    case 'EMAIL_NOT_FOUND':
      return { status: 401, message: 'Invalid email or password.' };
    case 'EMAIL_EXISTS':
      return { status: 409, message: 'An account with this email already exists.' };
    case 'WEAK_PASSWORD':
      return { status: 400, message: 'Password must be at least 6 characters.' };
    case 'USER_DISABLED':
      return { status: 403, message: 'This user account has been disabled.' };
    case 'TOO_MANY_ATTEMPTS_TRY_LATER':
      return { status: 429, message: 'Too many login attempts. Please wait a moment and retry.' };
    default:
      return { status: 401, message: code || 'Authentication failed.' };
  }
}

async function callFirebaseIdentity(
  endpoint: 'accounts:signInWithPassword' | 'accounts:signUp',
  payload: Record<string, unknown>
): Promise<{ idToken: string; localId: string; email: string; displayName?: string }> {
  const apiKey = process.env.FIREBASE_WEB_API_KEY?.trim() || DEFAULT_FIREBASE_WEB_API_KEY;
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, returnSecureToken: true }),
    }
  );
  const data = (await response.json()) as {
    idToken?: string;
    localId?: string;
    email?: string;
    displayName?: string;
    error?: { message?: string };
  };
  if (!response.ok || !data.idToken) {
    const mapped = formatIdentityError(data.error?.message);
    const err = new Error(mapped.message) as Error & { httpStatus?: number };
    err.httpStatus = mapped.status;
    throw err;
  }
  return {
    idToken: data.idToken,
    localId: data.localId || '',
    email: data.email || String(payload.email || ''),
    displayName: data.displayName,
  };
}

/** Check active backend authentication state. */
router.get('/session', async (req: Request, res: Response) => {
  try {
    const principal = await resolveAuthPrincipal(req);
    res.json(principal);
  } catch (error) {
    handleRouteError(res, 'Failed to read session status', error);
  }
});

/** Email/Password login verified through Firebase Auth (pawlife-ced47). */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = passwordLoginSchema.parse(req.body);
    const result = await callFirebaseIdentity('accounts:signInWithPassword', { email, password });
    setSessionCookie(req, res, result.idToken);
    res.json({
      authenticated: true,
      mode: 'firebase-jwt',
      user: {
        uid: result.localId,
        email: result.email,
        displayName: result.displayName || result.email.split('@')[0],
      },
    });
  } catch (error) {
    const status = (error as { httpStatus?: number })?.httpStatus;
    if (status) {
      res.status(status).json({ error: (error as Error).message });
      return;
    }
    handleRouteError(res, 'Failed to sign in', error);
  }
});

/** Create a Firebase Auth user + PostgreSQL User record. */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);
    const result = await callFirebaseIdentity('accounts:signUp', {
      email,
      password,
      displayName: name,
    });

    await prisma.user.upsert({
      where: { email: result.email },
      update: { name },
      create: { email: result.email, name, role: 'OWNER', avatar: '🐕' },
    });

    setSessionCookie(req, res, result.idToken);
    res.status(201).json({
      authenticated: true,
      mode: 'firebase-jwt',
      user: {
        uid: result.localId,
        email: result.email,
        displayName: name,
      },
    });
  } catch (error) {
    const status = (error as { httpStatus?: number })?.httpStatus;
    if (status) {
      res.status(status).json({ error: (error as Error).message });
      return;
    }
    handleRouteError(res, 'Failed to register user', error);
  }
});

/** Admin login using configured server API_SECRET_KEY. */
router.post('/apikey', (req: Request, res: Response) => {
  try {
    const { apiKey } = apiKeyLoginSchema.parse(req.body);
    const expectedKey = process.env.API_SECRET_KEY?.trim();
    if (!expectedKey || expectedKey === 'change-me-to-a-strong-random-secret') {
      res.status(503).json({ error: 'Server API key login is not configured in this environment.' });
      return;
    }
    const bufA = Buffer.from(apiKey);
    const bufB = Buffer.from(expectedKey);
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      res.status(401).json({ error: 'Invalid server API key.' });
      return;
    }
    setSessionCookie(req, res, apiKey);
    res.json({
      authenticated: true,
      mode: 'api-key',
      user: { email: 'Backend Admin (API Key)', displayName: 'Backend Admin' },
    });
  } catch (error) {
    handleRouteError(res, 'Failed to verify API key', error);
  }
});

/** Clear the HttpOnly backend session cookie. */
router.post('/logout', (req: Request, res: Response) => {
  const isSecure = req.secure || req.get('x-forwarded-proto') === 'https';
  res.clearCookie(BACKEND_SESSION_COOKIE, {
    httpOnly: true,
    sameSite: 'strict',
    secure: isSecure,
    path: '/',
  });
  res.json({ authenticated: false });
});

export default router;
