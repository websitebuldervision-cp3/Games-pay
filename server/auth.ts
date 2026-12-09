import crypto from 'node:crypto';
import type { Request } from 'express';
import { db, cleanupExpiredSessions } from './db.ts';
import type { UserRow } from './db.ts';

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
const ADMIN_SESSION_DURATION_MS = 12 * 60 * 60 * 1000;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const actualBuffer = crypto.scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedHex, 'hex');
  if (actualBuffer.length !== expectedBuffer.length) return false;
  return crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length >= 20 ? token : null;
}

export function createUserSession(userId: string): string {
  cleanupExpiredSessions();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS);

  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, userId, now.toISOString(), expiresAt.toISOString());

  return rawToken;
}

export function getAuthenticatedUser(req: Request): UserRow | null {
  const token = extractBearerToken(req);
  if (!token) return null;

  const tokenHash = hashSessionToken(token);
  const now = new Date().toISOString();

  const session = db
    .prepare('SELECT user_id, expires_at FROM sessions WHERE token_hash = ?')
    .get(tokenHash) as { user_id: string; expires_at: string } | undefined;

  if (!session || session.expires_at <= now) {
    if (session) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    }
    return null;
  }

  const user = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(session.user_id) as UserRow | undefined;

  return user ?? null;
}

export function revokeUserSession(req: Request): void {
  const token = extractBearerToken(req);
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
}

export function hasAdminConfigured(): { configured: boolean; viaEnv: boolean } {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    return { configured: true, viaEnv: true };
  }
  const row = db
    .prepare('SELECT id FROM admin_credentials WHERE id = 1')
    .get() as { id: number } | undefined;
  return { configured: Boolean(row), viaEnv: false };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    const actual = Buffer.from(passcode, 'utf8');
    const expected = Buffer.from(envPasscode, 'utf8');
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  }

  const row = db
    .prepare('SELECT password_hash FROM admin_credentials WHERE id = 1')
    .get() as { password_hash: string } | undefined;
  if (!row) return false;
  return verifyPassword(passcode, row.password_hash);
}

export function createAdminSession(): string {
  cleanupExpiredSessions();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ADMIN_SESSION_DURATION_MS);

  db.prepare(
    'INSERT INTO admin_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)'
  ).run(tokenHash, now.toISOString(), expiresAt.toISOString());

  return rawToken;
}

export function isAdminAuthenticated(req: Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;

  const tokenHash = hashSessionToken(token);
  const now = new Date().toISOString();
  const row = db
    .prepare('SELECT expires_at FROM admin_sessions WHERE token_hash = ?')
    .get(tokenHash) as { expires_at: string } | undefined;

  if (!row || row.expires_at <= now) {
    if (row) {
      db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    }
    return false;
  }
  return true;
}

export function constantTimeMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Checks whether an official Tenomixx partner API URL & key are explicitly configured in server env.
 * Validates HTTPS and prevents SSRF against private/loopback addresses.
 */
export function getAuthorizedTenomixxApiConfig(): {
  url: string;
  apiKey: string;
} | null {
  const rawUrl = process.env.TENOMIXX_OFFICIAL_API_URL?.trim();
  const apiKey = process.env.TENOMIXX_API_KEY?.trim();
  if (!rawUrl || !apiKey) return null;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      host !== 'tenomixx.com' && !host.endsWith('.tenomixx.com')
    ) {
      return null;
    }
    return { url: parsed.toString(), apiKey };
  } catch {
    return null;
  }
}
