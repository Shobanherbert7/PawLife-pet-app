import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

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
  const renderOrigin = process.env.RENDER_EXTERNAL_URL?.trim().replace(/\/+$/, '');
  if (renderOrigin && origin === renderOrigin) return true;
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

function decodeBase64UrlJson<T>(segment: string): T {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf8')) as T;
}

function parseMaxAgeSeconds(cacheControl: string | null): number {
  const match = cacheControl?.match(/max-age=(\d+)/i);
  return match ? Number(match[1]) : 3600;
}

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && now < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }

  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to load Firebase public certificates (HTTP ${res.status})`);
  }
  const certs = (await res.json()) as Record<string, string>;
  const maxAgeMs = Math.max(parseMaxAgeSeconds(res.headers.get('cache-control')), 60) * 1000;
  cachedCerts = { certs, expiresAt: now + maxAgeMs };
  return certs;
}

interface FirebaseTokenHeader {
  alg?: string;
  kid?: string;
}

interface FirebaseTokenPayload {
  aud?: string;
  iss?: string;
  sub?: string;
  email?: string;
  exp?: number;
  iat?: number;
  auth_time?: number;
}

export interface AuthPrincipal {
  authenticated: boolean;
  isAdmin: boolean;
  mode: 'api-key' | 'firebase-jwt' | 'admin-session' | null;
  uid?: string;
  email?: string;
}

const ADMIN_SESSION_PREFIX = 'adm.';

function getSessionSigningSecret(): string | null {
  const key = process.env.API_SECRET_KEY?.trim();
  if (key && key !== 'change-me-to-a-strong-random-secret') {
    return key;
  }
  const pwHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (pwHash) {
    return crypto.createHash('sha256').update(`pawlife:${pwHash}`).digest('hex');
  }
  return null;
}

export function createAdminSessionToken(username: string): string {
  const secret = getSessionSigningSecret();
  if (!secret) {
    throw new Error('Admin session signing key is not configured');
  }
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      role: 'ADMIN',
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${ADMIN_SESSION_PREFIX}${payload}`)
    .digest('base64url');
  return `${ADMIN_SESSION_PREFIX}${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string): { sub: string } | null {
  if (!token.startsWith(ADMIN_SESSION_PREFIX)) return null;
  const secret = getSessionSigningSecret();
  if (!secret) return null;

  const rest = token.slice(ADMIN_SESSION_PREFIX.length);
  const dotIdx = rest.indexOf('.');
  if (dotIdx <= 0) return null;

  const payloadB64 = rest.slice(0, dotIdx);
  const providedSig = rest.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${ADMIN_SESSION_PREFIX}${payloadB64}`)
    .digest('base64url');

  if (!timingSafeEquals(providedSig, expectedSig)) return null;

  try {
    const parsed = decodeBase64UrlJson<{ sub?: string; role?: string; exp?: number }>(payloadB64);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!parsed.sub || parsed.role !== 'ADMIN' || typeof parsed.exp !== 'number' || parsed.exp <= nowSec) {
      return null;
    }
    return { sub: parsed.sub };
  } catch {
    return null;
  }
}

export function verifyPasswordAgainstHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, saltHex, hashHex] = parts;
  if (!saltHex || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, 'hex');
    const derived = crypto.scryptSync(password, saltHex, expected.length);
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

const DEFAULT_ADMIN_EMAILS = [
  'shobanherbert7@gmail.com',
  'admin@pawlife.app',
  'shoban@pawlife.app',
];

export function isAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const configured = process.env.ADMIN_EMAILS?.trim();
  const allowlist = configured
    ? configured
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
    : DEFAULT_ADMIN_EMAILS;
  return allowlist.includes(normalized);
}

export const BACKEND_SESSION_COOKIE = 'pawlife_backend_token';

function extractCookieValue(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(pair.slice(idx + 1).trim());
      } catch {
        return pair.slice(idx + 1).trim();
      }
    }
  }
  return undefined;
}

export async function verifyAndDecodeFirebaseIdToken(
  token: string
): Promise<FirebaseTokenPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSig] = parts;
  if (!encodedHeader || !encodedPayload || !encodedSig) return null;

  let header: FirebaseTokenHeader;
  let payload: FirebaseTokenPayload;
  try {
    header = decodeBase64UrlJson<FirebaseTokenHeader>(encodedHeader);
    payload = decodeBase64UrlJson<FirebaseTokenPayload>(encodedPayload);
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || !header.kid) return null;

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim() || 'pawlife-ced47';
  const nowSec = Math.floor(Date.now() / 1000);

  if (payload.aud !== projectId) return null;
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) return null;
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) return null;
  if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300) return null;

  const certs = await getFirebasePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) return null;

  const signatureNormalized = encodedSig.replace(/-/g, '+').replace(/_/g, '/');
  const signatureBuffer = Buffer.from(
    signatureNormalized.padEnd(Math.ceil(signatureNormalized.length / 4) * 4, '='),
    'base64'
  );

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${encodedHeader}.${encodedPayload}`);
  verifier.end();
  return verifier.verify(certPem, signatureBuffer) ? payload : null;
}

export async function verifyFirebaseIdToken(token: string): Promise<boolean> {
  return Boolean(await verifyAndDecodeFirebaseIdToken(token));
}

export async function resolveAuthPrincipal(req: Request): Promise<AuthPrincipal> {
  const headerKey = req.header('x-api-key')?.trim();
  const authHeader = req.header('authorization')?.trim();
  const bearerToken = authHeader?.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : undefined;
  const cookieToken = extractCookieValue(req.header('cookie'), BACKEND_SESSION_COOKIE);

  const expectedKey = process.env.API_SECRET_KEY?.trim();
  const hasValidApiKeyConfig = Boolean(
    expectedKey && expectedKey !== 'change-me-to-a-strong-random-secret'
  );

  const apiKeyCandidate = headerKey || bearerToken || cookieToken;
  if (hasValidApiKeyConfig && expectedKey && apiKeyCandidate && timingSafeEquals(apiKeyCandidate, expectedKey)) {
    return { authenticated: true, isAdmin: true, mode: 'api-key', email: 'Backend Admin (API Key)' };
  }

  const sessionCandidate = bearerToken || cookieToken;
  if (sessionCandidate && sessionCandidate.startsWith(ADMIN_SESSION_PREFIX)) {
    const session = verifyAdminSessionToken(sessionCandidate);
    if (session) {
      return {
        authenticated: true,
        isAdmin: true,
        mode: 'admin-session',
        uid: session.sub,
        email: session.sub,
      };
    }
  }

  const jwtCandidate = bearerToken || cookieToken;
  if (jwtCandidate && jwtCandidate.split('.').length === 3) {
    try {
      const payload = await verifyAndDecodeFirebaseIdToken(jwtCandidate);
      if (payload) {
        return {
          authenticated: true,
          isAdmin: isAdminEmail(payload.email),
          mode: 'firebase-jwt',
          uid: payload.sub,
          email: payload.email,
        };
      }
    } catch (err) {
      console.warn('[Auth] Firebase ID token verification failed:', err instanceof Error ? err.message : err);
    }
  }

  return { authenticated: false, isAdmin: false, mode: null };
}

export async function isAuthorizedRequest(req: Request): Promise<boolean> {
  const principal = await resolveAuthPrincipal(req);
  return principal.authenticated;
}

export async function requireAdminApi(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (process.env.API_AUTH_REQUIRED !== 'true') {
    next();
    return;
  }

  const principal = await resolveAuthPrincipal(req);
  if (!principal.authenticated) {
    res.status(401).json({ error: 'Unauthorized: Admin authentication required.' });
    return;
  }
  if (!principal.isAdmin) {
    res.status(403).json({ error: 'Forbidden: Admin access only.' });
    return;
  }
  next();
}

/**
 * Enforces write authentication on mutating requests when API_AUTH_REQUIRED=true.
 * Accepts either a valid Firebase ID token (`Authorization: Bearer <jwt>`)
 * or a configured server key (`x-api-key: <secret>` / `Authorization: Bearer <secret>`).
 */
export async function requireWriteAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }

  if (process.env.API_AUTH_REQUIRED !== 'true') {
    next();
    return;
  }

  if (await isAuthorizedRequest(req)) {
    next();
    return;
  }

  res.status(401).json({
    error: 'Unauthorized: valid Firebase ID token or API key required.',
  });
}
