import type { Handle } from '@sveltejs/kit/hooks';
import { json, redirect } from '@sveltejs/kit';
import { SESSION_COOKIE_NAME, verifyAdminSession } from './lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
  const token = event.cookies.get(SESSION_COOKIE_NAME);
  event.locals.admin = token ? verifyAdminSession(token) : null;

  const { pathname } = event.url;

  if (pathname.startsWith('/api/admin')) {
    if (!event.locals.admin) {
      return json({ error: 'Unauthorized. Silakan login sebagai admin.' }, { status: 401 });
    }
  } else if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!event.locals.admin) {
      const next = encodeURIComponent(pathname + event.url.search);
      throw redirect(303, `/admin/login?next=${next}`);
    }
  }

  const response = await resolve(event);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return response;
};
