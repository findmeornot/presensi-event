import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import {
  SESSION_COOKIE_NAME,
  createAdminSession,
  verifyPassword
} from '../../../lib/server/auth';
import { db } from '../../../lib/server/db/index';
import { admins } from '../../../lib/server/db/schema';
import { cleanText } from '../../../lib/server/validation';

export async function load({ locals, url }) {
  if (locals.admin) {
    const next = url.searchParams.get('next');
    throw redirect(303, next && next.startsWith('/admin') ? next : '/admin');
  }
  return {};
}

export const actions = {
  default: async ({ request, cookies, url }) => {
    const formData = await request.formData();
    const username = cleanText(formData.get('username'), 60);
    const password = String(formData.get('password') ?? '');

    if (!username || !password) {
      return fail(400, {
        error: 'Username dan password wajib diisi.',
        username
      });
    }

    const admin = db
      .select({
        id: admins.id,
        username: admins.username,
        name: admins.name,
        passwordHash: admins.passwordHash
      })
      .from(admins)
      .where(eq(admins.username, username))
      .get();

    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      return fail(401, {
        error: 'Username atau password salah.',
        username
      });
    }

    const session = createAdminSession(admin.id);
    cookies.set(SESSION_COOKIE_NAME, session.token, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: url.protocol === 'https:',
      expires: session.expiresAt
    });

    const next = url.searchParams.get('next');
    throw redirect(303, next && next.startsWith('/admin') ? next : '/admin');
  }
};
