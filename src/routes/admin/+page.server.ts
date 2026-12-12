import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../../lib/server/db/index';
import { draws, events, participants, winners } from '../../lib/server/db/schema';

export async function load() {
  const totalEvents =
    db.select({ count: sql<number>`count(*)` }).from(events).get()?.count ?? 0;

  const activeEvents =
    db
      .select({ count: sql<number>`count(*)` })
      .from(events)
      .where(eq(events.isActive, true))
      .get()?.count ?? 0;

  const totalParticipants =
    db.select({ count: sql<number>`count(*)` }).from(participants).get()?.count ?? 0;

  const totalWinners =
    db.select({ count: sql<number>`count(*)` }).from(winners).get()?.count ?? 0;

  const recentRegistrations = db
    .select({
      id: participants.id,
      fullName: participants.fullName,
      institution: participants.institution,
      eventName: events.name,
      eventSlug: events.slug,
      createdAt: participants.createdAt
    })
    .from(participants)
    .innerJoin(events, eq(participants.eventId, events.id))
    .orderBy(desc(participants.createdAt), desc(participants.id))
    .limit(6)
    .all();

  const recentWinners = db
    .select({
      id: winners.id,
      fullName: participants.fullName,
      institution: participants.institution,
      drawName: draws.name,
      eventName: events.name,
      createdAt: winners.createdAt
    })
    .from(winners)
    .innerJoin(participants, eq(winners.participantId, participants.id))
    .innerJoin(draws, eq(winners.drawId, draws.id))
    .innerJoin(events, eq(winners.eventId, events.id))
    .orderBy(desc(winners.createdAt), desc(winners.id))
    .limit(6)
    .all();

  return {
    stats: {
      totalEvents,
      activeEvents,
      totalParticipants,
      totalWinners
    },
    recentRegistrations,
    recentWinners
  };
}
