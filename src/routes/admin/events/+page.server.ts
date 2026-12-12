import { fail } from '@sveltejs/kit';
import { desc, eq, sql } from 'drizzle-orm';
import { db, sqlite } from '../../../lib/server/db/index';
import { draws, events, participants, winners } from '../../../lib/server/db/schema';
import {
  cleanText,
  isValidSlug,
  parsePositiveInt,
  slugify
} from '../../../lib/server/validation';

export async function load() {
  const rows = db
    .select({
      id: events.id,
      name: events.name,
      slug: events.slug,
      description: events.description,
      location: events.location,
      eventDate: events.eventDate,
      isActive: events.isActive,
      createdAt: events.createdAt,
      participantCount: sql<number>`(SELECT count(*) FROM participants WHERE participants.event_id = ${events.id})`,
      drawCount: sql<number>`(SELECT count(*) FROM draws WHERE draws.event_id = ${events.id})`,
      winnerCount: sql<number>`(SELECT count(*) FROM winners WHERE winners.event_id = ${events.id})`
    })
    .from(events)
    .orderBy(desc(events.eventDate), desc(events.id))
    .all();

  return {
    events: rows
  };
}

export const actions = {
  create: async ({ request, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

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
      return fail(400, {
        error: 'Slug tidak valid. Gunakan huruf kecil, angka, dan tanda hubung (-).'
      });
    }
    if (!eventDate) {
      return fail(400, { error: 'Tanggal pelaksanaan wajib diisi.' });
    }

    const existing = db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.slug, slug))
      .get();

    if (existing) {
      return fail(409, { error: `Slug "${slug}" sudah digunakan oleh event lain.` });
    }

    db.insert(events)
      .values({
        name,
        slug,
        description,
        location,
        eventDate,
        isActive,
        createdAt: new Date().toISOString()
      })
      .run();

    return { success: true, message: `Event "${name}" berhasil dibuat.` };
  },

  toggleActive: async ({ request, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

    const formData = await request.formData();
    const eventId = parsePositiveInt(formData.get('eventId'));
    if (!eventId) return fail(400, { error: 'ID event tidak valid.' });

    const current = db
      .select({ id: events.id, isActive: events.isActive })
      .from(events)
      .where(eq(events.id, eventId))
      .get();

    if (!current) return fail(404, { error: 'Event tidak ditemukan.' });

    db.update(events)
      .set({ isActive: !current.isActive })
      .where(eq(events.id, eventId))
      .run();

    return {
      success: true,
      message: !current.isActive ? 'Event diaktifkan.' : 'Event dinonaktifkan.'
    };
  },

  delete: async ({ request, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

    const formData = await request.formData();
    const eventId = parsePositiveInt(formData.get('eventId'));
    if (!eventId) return fail(400, { error: 'ID event tidak valid.' });

    const existing = db
      .select({ id: events.id, name: events.name })
      .from(events)
      .where(eq(events.id, eventId))
      .get();

    if (!existing) return fail(404, { error: 'Event tidak ditemukan.' });

    const tx = sqlite.transaction(() => {
      db.delete(winners).where(eq(winners.eventId, eventId)).run();
      db.delete(draws).where(eq(draws.eventId, eventId)).run();
      db.delete(participants).where(eq(participants.eventId, eventId)).run();
      db.delete(events).where(eq(events.id, eventId)).run();
    });
    tx();

    return {
      success: true,
      message: `Event "${existing.name}" dan seluruh data terkait berhasil dihapus.`
    };
  }
};
