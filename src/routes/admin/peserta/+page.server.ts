import { fail } from '@sveltejs/kit';
import { and, desc, eq, like, or, type SQL } from 'drizzle-orm';
import { db } from '../../../lib/server/db/index';
import { draws, events, participants, winners } from '../../../lib/server/db/schema';
import { cleanText, parsePositiveInt } from '../../../lib/server/validation';

export async function load({ url }) {
  const eventIdParam = parsePositiveInt(url.searchParams.get('eventId'));
  const q = cleanText(url.searchParams.get('q'), 100);

  const eventList = db
    .select({ id: events.id, name: events.name })
    .from(events)
    .orderBy(desc(events.eventDate), desc(events.id))
    .all();

  const conditions: SQL[] = [];
  if (eventIdParam) {
    conditions.push(eq(participants.eventId, eventIdParam));
  }
  if (q) {
    const pattern = `%${q}%`;
    const searchCond = or(
      like(participants.fullName, pattern),
      like(participants.institution, pattern),
      like(participants.phone, pattern)
    );
    if (searchCond) conditions.push(searchCond);
  }

  const rows = db
    .select({
      id: participants.id,
      fullName: participants.fullName,
      institution: participants.institution,
      phone: participants.phone,
      createdAt: participants.createdAt,
      eventId: events.id,
      eventName: events.name,
      winnerId: winners.id,
      drawName: draws.name
    })
    .from(participants)
    .innerJoin(events, eq(participants.eventId, events.id))
    .leftJoin(winners, eq(winners.participantId, participants.id))
    .leftJoin(draws, eq(winners.drawId, draws.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(participants.createdAt), desc(participants.id))
    .limit(500)
    .all();

  return {
    events: eventList,
    participants: rows,
    filters: {
      eventId: eventIdParam ? String(eventIdParam) : '',
      q
    }
  };
}

export const actions = {
  delete: async ({ request, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

    const formData = await request.formData();
    const participantId = parsePositiveInt(formData.get('participantId'));
    if (!participantId) return fail(400, { error: 'ID peserta tidak valid.' });

    const existing = db
      .select({ id: participants.id, fullName: participants.fullName })
      .from(participants)
      .where(eq(participants.id, participantId))
      .get();

    if (!existing) return fail(404, { error: 'Peserta tidak ditemukan.' });

    const hasWon = db
      .select({ id: winners.id })
      .from(winners)
      .where(eq(winners.participantId, participantId))
      .get();

    if (hasWon) {
      return fail(409, {
        error: `Peserta "${existing.fullName}" sudah tercatat sebagai pemenang undian. Reset riwayat undian terkait terlebih dahulu jika ingin menghapus.`
      });
    }

    db.delete(participants).where(eq(participants.id, participantId)).run();

    return {
      success: true,
      message: `Peserta "${existing.fullName}" berhasil dihapus.`
    };
  }
};
