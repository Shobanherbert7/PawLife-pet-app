import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  BACKEND_SESSION_COOKIE,
  createAdminSessionToken,
  isAdminEmail,
  resolveAuthPrincipal,
  verifyPasswordAgainstHash,
} from '../middleware/auth';
import { handleRouteError } from '../utils/validation';

const router = Router();

const DEFAULT_FIREBASE_WEB_API_KEY = 'AIzaSyCNgrcU2tWoTf2IjSaGiBtmPvReSNzAwcw';

const adminLoginSchema = z
  .object({
    username: z.string().trim().optional(),
    email: z.string().trim().optional(),
    password: z.string().min(1, 'Password is required'),
  })
  .transform((val) => ({
    identifier: (val.username || val.email || '').trim(),
    password: val.password,
  }))
  .refine((val) => val.identifier.length > 0, {
    message: 'Admin username or email is required',
    path: ['username'],
  });

const apiKeyLoginSchema = z.object({
  apiKey: z.string().trim().min(1, 'Admin API key is required'),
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
      return { status: 401, message: 'Invalid admin username or password.' };
    case 'USER_DISABLED':
      return { status: 403, message: 'This admin account has been disabled.' };
    case 'TOO_MANY_ATTEMPTS_TRY_LATER':
      return { status: 429, message: 'Too many login attempts. Please wait a moment and retry.' };
    default:
      return { status: 401, message: code || 'Admin authentication failed.' };
  }
}

async function verifyFirebasePassword(
  email: string,
  password: string
): Promise<{ idToken: string; localId: string; email: string; displayName?: string }> {
  const apiKey = process.env.FIREBASE_WEB_API_KEY?.trim() || DEFAULT_FIREBASE_WEB_API_KEY;
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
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
    email: data.email || email,
    displayName: data.displayName,
  };
}

/** Check active backend admin authentication state. */
router.get('/session', async (req: Request, res: Response) => {
  try {
    const principal = await resolveAuthPrincipal(req);
    res.json(principal);
  } catch (error) {
    handleRouteError(res, 'Failed to read session status', error);
  }
});

/** Admin-only Username/Password or Email/Password login. */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { identifier, password } = adminLoginSchema.parse(req.body);
    const configuredUser = process.env.ADMIN_USERNAME?.trim();
    const configuredHash = process.env.ADMIN_PASSWORD_HASH?.trim();

    if (configuredUser && configuredHash) {
      if (identifier.toLowerCase() === configuredUser.toLowerCase()) {
        if (!verifyPasswordAgainstHash(password, configuredHash)) {
          res.status(401).json({ error: 'Invalid admin username or password.' });
          return;
        }
        const sessionToken = createAdminSessionToken(configuredUser);
        setSessionCookie(req, res, sessionToken);
        res.json({
          authenticated: true,
          isAdmin: true,
          mode: 'admin-session',
          user: {
            uid: configuredUser,
            email: configuredUser,
            displayName: 'Backend Admin',
          },
        });
        return;
      }
    }

    if (!identifier.includes('@')) {
      res.status(401).json({ error: 'Invalid admin username or password.' });
      return;
    }

    if (!isAdminEmail(identifier)) {
      res.status(403).json({ error: 'Forbidden: Admin access only.' });
      return;
    }

    const result = await verifyFirebasePassword(identifier, password);
    if (!isAdminEmail(result.email)) {
      res.status(403).json({ error: 'Forbidden: Admin access only.' });
      return;
    }

    setSessionCookie(req, res, result.idToken);
    res.json({
      authenticated: true,
      isAdmin: true,
      mode: 'firebase-jwt',
      user: {
        uid: result.localId,
        email: result.email,
        displayName: result.displayName || 'Backend Admin',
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

/** Public user registration is disabled on backend admin portal. */
router.post('/register', (_req: Request, res: Response) => {
  res.status(403).json({ error: 'Public registration is disabled. Admin login only.' });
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
      res.status(401).json({ error: 'Invalid admin API key.' });
      return;
    }
    setSessionCookie(req, res, apiKey);
    res.json({
      authenticated: true,
      isAdmin: true,
      mode: 'api-key',
      user: { email: 'Backend Admin (API Key)', displayName: 'Backend Admin' },
    });
  } catch (error) {
    handleRouteError(res, 'Failed to verify admin API key', error);
  }
});

/** Clear the HttpOnly backend admin session cookie. */
router.post('/logout', (req: Request, res: Response) => {
  const isSecure = req.secure || req.get('x-forwarded-proto') === 'https';
  res.clearCookie(BACKEND_SESSION_COOKIE, {
    httpOnly: true,
    sameSite: 'strict',
    secure: isSecure,
    path: '/',
  });
  res.json({ authenticated: false, isAdmin: false });
});

export default router;
