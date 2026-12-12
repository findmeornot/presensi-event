import { fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, notExists } from 'drizzle-orm';
import { db } from '../../../lib/server/db/index';
import { draws, events, participants, winners } from '../../../lib/server/db/schema';
import { cleanText, parsePositiveInt } from '../../../lib/server/validation';

export async function load({ url }) {
  const eventList = db
    .select({
      id: events.id,
      name: events.name,
      slug: events.slug,
      isActive: events.isActive
    })
    .from(events)
    .orderBy(desc(events.eventDate), desc(events.id))
    .all();

  const requestedEventId = parsePositiveInt(url.searchParams.get('eventId'));
  const selectedEvent =
    eventList.find((e) => e.id === requestedEventId) ?? eventList[0] ?? null;

  if (!selectedEvent) {
    return {
      events: [],
      selectedEvent: null,
      draws: [],
      selectedDraw: null,
      eligibleParticipants: [],
      winnerHistory: []
    };
  }

  const drawList = db
    .select({
      id: draws.id,
      eventId: draws.eventId,
      name: draws.name,
      createdAt: draws.createdAt
    })
    .from(draws)
    .where(eq(draws.eventId, selectedEvent.id))
    .orderBy(desc(draws.id))
    .all();

  const requestedDrawId = parsePositiveInt(url.searchParams.get('drawId'));
  const selectedDraw =
    drawList.find((d) => d.id === requestedDrawId) ?? drawList[0] ?? null;

  const eligibleParticipants = db
    .select({
      id: participants.id,
      fullName: participants.fullName,
      institution: participants.institution,
      phone: participants.phone
    })
    .from(participants)
    .where(
      and(
        eq(participants.eventId, selectedEvent.id),
        notExists(
          db
            .select({ id: winners.id })
            .from(winners)
            .where(
              and(
                eq(winners.eventId, selectedEvent.id),
                eq(winners.participantId, participants.id)
              )
            )
        )
      )
    )
    .orderBy(participants.id)
    .all();

  const winnerHistory = db
    .select({
      id: winners.id,
      drawId: draws.id,
      drawName: draws.name,
      participantId: participants.id,
      fullName: participants.fullName,
      institution: participants.institution,
      phone: participants.phone,
      createdAt: winners.createdAt
    })
    .from(winners)
    .innerJoin(draws, eq(winners.drawId, draws.id))
    .innerJoin(participants, eq(winners.participantId, participants.id))
    .where(eq(winners.eventId, selectedEvent.id))
    .orderBy(desc(winners.createdAt), desc(winners.id))
    .all();

  return {
    events: eventList,
    selectedEvent,
    draws: drawList,
    selectedDraw,
    eligibleParticipants,
    winnerHistory
  };
}

export const actions = {
  createDraw: async ({ request, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

    const formData = await request.formData();
    const eventId = parsePositiveInt(formData.get('eventId'));
    const name = cleanText(formData.get('name'), 120);

    if (!eventId) return fail(400, { error: 'Event wajib dipilih.' });
    if (name.length < 2) return fail(400, { error: 'Nama sesi undian minimal 2 karakter.' });

    const eventExists = db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.id, eventId))
      .get();

    if (!eventExists) return fail(404, { error: 'Event tidak ditemukan.' });

    const inserted = db
      .insert(draws)
      .values({
        eventId,
        name,
        createdAt: new Date().toISOString()
      })
      .returning({ id: draws.id })
      .get();

    throw redirect(303, `/admin/undian?eventId=${eventId}&drawId=${inserted.id}`);
  },

  resetDraw: async ({ request, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

    const formData = await request.formData();
    const drawId = parsePositiveInt(formData.get('drawId'));
    if (!drawId) return fail(400, { error: 'ID sesi undian tidak valid.' });

    db.delete(winners).where(eq(winners.drawId, drawId)).run();

    return { success: true, message: 'Pemenang pada sesi undian ini berhasil direset.' };
  },

  resetEventDraws: async ({ request, locals }) => {
    if (!locals.admin) return fail(401, { error: 'Unauthorized' });

    const formData = await request.formData();
    const eventId = parsePositiveInt(formData.get('eventId'));
    if (!eventId) return fail(400, { error: 'ID event tidak valid.' });

    db.delete(winners).where(eq(winners.eventId, eventId)).run();

    return {
      success: true,
      message: 'Seluruh riwayat pemenang untuk event ini berhasil direset.'
    };
  }
};
