import { error, fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { db, sqlite } from '../../../../lib/server/db/index';
import { draws, events, participants, winners } from '../../../../lib/server/db/schema';
import {
  cleanText,
  isValidSlug,
  parsePositiveInt,
  slugify
} from '../../../../lib/server/validation';

export async function load({ params }) {
  const eventId = parsePositiveInt(params.id);
  if (!eventId) throw error(404, 'Event tidak ditemukan.');

  const event = db.select().from(events).where(eq(events.id, eventId)).get();
  if (!event) throw error(404, 'Event tidak ditemukan.');

  const participantCount =
    db
      .select({ count: sql<number>`count(*)` })
      .from(participants)
      .where(eq(participants.eventId, eventId))
      .get()?.count ?? 0;

  const drawCount =
    db
      .select({ count: sql<number>`count(*)` })
      .from(draws)
      .where(eq(draws.eventId, eventId))
      .get()?.count ?? 0;

  const winnerCount =
    db
      .select({ count: sql<number>`count(*)` })
      .from(winners)
      .where(eq(winners.eventId, eventId))
      .get()?.count ?? 0;

  const recentParticipants = db
    .select()
    .from(participants)
    .where(eq(participants.eventId, eventId))
    .orderBy(desc(participants.createdAt), desc(participants.id))
    .limit(10)
    .all();

  return {
    event,
    stats: {
      participantCount,
      drawCount,
      winnerCount,
      eligibleCount: Math.max(0, participantCount - winnerCount)
    },
    recentParticipants
  };
}

export const actions = {
  update: async ({ request, params, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

    const eventId = parsePositiveInt(params.id);
    if (!eventId) return fail(400, { error: 'ID event tidak valid.' });

    const formData = await request.formData();
    const name = cleanText(formData.get('name'), 150);
    const rawSlug = cleanText(formData.get('slug'), 100);
    const slug = slugify(rawSlug || name);
    const description = cleanText(formData.get('description'), 1000) || null;
    const location = cleanText(formData.get('location'), 200) || null;
    const eventDate = cleanText(formData.get('eventDate'), 30);
    const isActive = formData.get('isActive') === 'on';

    if (name.length < 3) {
      return fail(400, { error: 'Nama event minimal 3 karakter.' });
    }
    if (!isValidSlug(slug)) {
      return fail(400, { error: 'Slug tidak valid.' });
    }
    if (!eventDate) {
      return fail(400, { error: 'Tanggal pelaksanaan wajib diisi.' });
    }

    const conflict = db
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.slug, slug), ne(events.id, eventId)))
      .get();

    if (conflict) {
      return fail(409, { error: `Slug "${slug}" sudah dipakai event lain.` });
    }

    db.update(events)
      .set({ name, slug, description, location, eventDate, isActive })
      .where(eq(events.id, eventId))
      .run();

    return { success: true, message: 'Perubahan event berhasil disimpan.' };
  },

  delete: async ({ params, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

    const eventId = parsePositiveInt(params.id);
    if (!eventId) return fail(400, { error: 'ID event tidak valid.' });

    const tx = sqlite.transaction(() => {
      db.delete(winners).where(eq(winners.eventId, eventId)).run();
      db.delete(draws).where(eq(draws.eventId, eventId)).run();
      db.delete(participants).where(eq(participants.eventId, eventId)).run();
      db.delete(events).where(eq(events.id, eventId)).run();
    });
    tx();

    throw redirect(303, '/admin/events');
  }
};
