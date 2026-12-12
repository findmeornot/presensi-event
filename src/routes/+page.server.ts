import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../lib/server/db/index';
import { events, participants } from '../lib/server/db/schema';

export async function load() {
  const activeEvents = db
    .select({
      id: events.id,
      name: events.name,
      slug: events.slug,
      description: events.description,
      location: events.location,
      eventDate: events.eventDate,
      participantCount: sql<number>`count(${participants.id})`
    })
    .from(events)
    .leftJoin(participants, eq(events.id, participants.eventId))
    .where(eq(events.isActive, true))
    .groupBy(events.id)
    .orderBy(desc(events.eventDate), desc(events.id))
    .all();

  return {
    activeEvents
  };
}
