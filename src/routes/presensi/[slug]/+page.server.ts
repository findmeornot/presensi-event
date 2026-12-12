import { error, fail } from '@sveltejs/kit';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../../lib/server/db/index';
import { events, participants } from '../../../lib/server/db/schema';
import { cleanText, normalizePhone } from '../../../lib/server/validation';

function getParticipantCount(eventId: number): number {
  const row = db
    .select({ count: sql<number>`count(*)` })
    .from(participants)
    .where(eq(participants.eventId, eventId))
    .get();
  return row?.count ?? 0;
}

export async function load({ params }) {
  const event = db
    .select({
      id: events.id,
      name: events.name,
      slug: events.slug,
      description: events.description,
      location: events.location,
      eventDate: events.eventDate,
      isActive: events.isActive
    })
    .from(events)
    .where(eq(events.slug, params.slug))
    .get();

  if (!event) {
    throw error(404, 'Event presensi tidak ditemukan.');
  }

  return {
    event,
    participantCount: getParticipantCount(event.id)
  };
}

export const actions = {
  register: async ({ request, params }) => {
    const event = db
      .select({
        id: events.id,
        name: events.name,
        isActive: events.isActive
      })
      .from(events)
      .where(eq(events.slug, params.slug))
      .get();

    if (!event) {
      throw error(404, 'Event tidak ditemukan.');
    }

    if (!event.isActive) {
      return fail(403, {
        error: 'Pendaftaran presensi untuk event ini sedang ditutup.'
      });
    }

    const formData = await request.formData();
    const fullName = cleanText(formData.get('fullName'), 120);
    const institution = cleanText(formData.get('institution'), 150);
    const rawPhone = cleanText(formData.get('phone'), 30);

    const fieldErrors: Record<string, string> = {};

    if (fullName.length < 2) {
      fieldErrors.fullName = 'Nama lengkap minimal 2 karakter.';
    }
    if (institution.length < 2) {
      fieldErrors.institution = 'Asal instansi minimal 2 karakter.';
    }

    const phoneResult = normalizePhone(rawPhone);
    if (!phoneResult.valid) {
      fieldErrors.phone = phoneResult.error ?? 'Nomor HP tidak valid.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return fail(400, {
        error: 'Mohon periksa kembali data yang Anda masukkan.',
        fieldErrors,
        values: { fullName, institution, phone: rawPhone }
      });
    }

    const existing = db
      .select({ id: participants.id })
      .from(participants)
      .where(
        and(
          eq(participants.eventId, event.id),
          eq(participants.phone, phoneResult.normalized)
        )
      )
      .get();

    if (existing) {
      return fail(409, {
        error: 'Nomor HP ini sudah terdaftar pada event ini.',
        fieldErrors: {
          phone: 'Nomor HP sudah digunakan untuk presensi event ini.'
        },
        values: { fullName, institution, phone: rawPhone }
      });
    }

    const nowIso = new Date().toISOString();

    try {
      db.insert(participants)
        .values({
          eventId: event.id,
          fullName,
          institution,
          phone: phoneResult.normalized,
          createdAt: nowIso
        })
        .run();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('UNIQUE constraint failed')) {
        return fail(409, {
          error: 'Nomor HP ini sudah terdaftar pada event ini.',
          fieldErrors: {
            phone: 'Nomor HP sudah digunakan untuk presensi event ini.'
          },
          values: { fullName, institution, phone: rawPhone }
        });
      }
      throw err;
    }

    return {
      success: true,
      registeredName: fullName,
      registeredInstitution: institution,
      registeredPhone: phoneResult.normalized,
      registeredAt: nowIso,
      participantCount: getParticipantCount(event.id)
    };
  }
};
