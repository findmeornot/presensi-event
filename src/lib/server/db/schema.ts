import {
  sqliteTable,
  text,
  integer,
  uniqueIndex
} from 'drizzle-orm/sqlite-core';

export const admins = sqliteTable('admins', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').notNull()
});

export const sessions = sqliteTable('sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  adminId: integer('admin_id')
    .notNull()
    .references(() => admins.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull()
});

export const events = sqliteTable('events', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  location: text('location'),
  eventDate: text('event_date').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull()
});

export const participants = sqliteTable(
  'participants',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    eventId: integer('event_id')
      .notNull()
      .references(() => events.id),
    fullName: text('full_name').notNull(),
    institution: text('institution').notNull(),
    phone: text('phone').notNull(),
    createdAt: text('created_at').notNull()
  },
  (table) => [
    uniqueIndex('participants_event_phone_unique').on(table.eventId, table.phone)
  ]
);

export const draws = sqliteTable('draws', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  eventId: integer('event_id')
    .notNull()
    .references(() => events.id),
  name: text('name').notNull(),
  createdAt: text('created_at').notNull()
});

export const winners = sqliteTable(
  'winners',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    drawId: integer('draw_id')
      .notNull()
      .references(() => draws.id),
    eventId: integer('event_id')
      .notNull()
      .references(() => events.id),
    participantId: integer('participant_id')
      .notNull()
      .references(() => participants.id),
    createdAt: text('created_at').notNull()
  },
  (table) => [
    uniqueIndex('winners_event_participant_unique').on(
      table.eventId,
      table.participantId
    )
  ]
);