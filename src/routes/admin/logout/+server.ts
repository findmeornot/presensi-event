import { redirect } from '@sveltejs/kit';
import { SESSION_COOKIE_NAME, deleteAdminSession } from '../../../lib/server/auth';

export async function POST({ cookies }) {
  const token = cookies.get(SESSION_COOKIE_NAME);
  if (token) {
    deleteAdminSession(token);
  }
  cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
  throw redirect(303, '/admin/login');
}
