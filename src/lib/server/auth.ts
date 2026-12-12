import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual
} from 'node:crypto';
import { and, eq, gt } from 'drizzle-orm';
import { db } from './db/index';
import { admins, sessions } from './db/schema';

export const SESSION_COOKIE_NAME = 'presensi_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || 'dev-only-insecure-secret-change-in-env';
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }

  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) {
    return false;
  }

  try {
    const expected = Buffer.from(hashHex, 'hex');
    const actual = scryptSync(password, salt, expected.length);
    if (actual.length !== expected.length) {
      return false;
    }
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function hashSessionToken(token: string): string {
  return createHash('sha256')
    .update(`${token}:${getSessionSecret()}`)
    .digest('hex');
}

export function createAdminSession(adminId: number): {
  token: string;
  expiresAt: Date;
} {
  const token = randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  db.insert(sessions)
    .values({
      adminId,
      tokenHash,
      expiresAt: expiresAt.toISOString(),
      createdAt: now.toISOString()
    })
    .run();

  return { token, expiresAt };
}

export function verifyAdminSession(token: string): {
  id: number;
  username: string;
  name: string;
} | null {
  if (!token || token.length < 32) {
    return null;
  }

  const tokenHash = hashSessionToken(token);
  const nowIso = new Date().toISOString();

  const row = db
    .select({
      adminId: admins.id,
      username: admins.username,
      name: admins.name
    })
    .from(sessions)
    .innerJoin(admins, eq(sessions.adminId, admins.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, nowIso)))
    .get();

  if (!row) {
    return null;
  }

  return {
    id: row.adminId,
    username: row.username,
    name: row.name
  };
}

export function deleteAdminSession(token: string): void {
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  db.delete(sessions).where(eq(sessions.tokenHash, tokenHash)).run();
}
