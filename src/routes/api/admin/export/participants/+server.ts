import { and, desc, eq, like, or, type SQL } from 'drizzle-orm';
import { db } from '../../../../../lib/server/db/index';
import { draws, events, participants, winners } from '../../../../../lib/server/db/schema';
import { cleanText, parsePositiveInt } from '../../../../../lib/server/validation';
import { buildXlsxBuffer } from '../../../../../lib/server/xlsx';

export async function GET({ url, locals }) {
  if (!locals.admin) {
    return new Response('Unauthorized', { status: 401 });
  }

  const eventIdParam = parsePositiveInt(url.searchParams.get('eventId'));
  const q = cleanText(url.searchParams.get('q'), 100);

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
      fullName: participants.fullName,
      institution: participants.institution,
      phone: participants.phone,
      eventName: events.name,
      createdAt: participants.createdAt,
      drawName: draws.name
    })
    .from(participants)
    .innerJoin(events, eq(participants.eventId, events.id))
    .leftJoin(winners, eq(winners.participantId, participants.id))
    .leftJoin(draws, eq(winners.drawId, draws.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(participants.createdAt), desc(participants.id))
    .all();

  const headers = [
    'No',
    'Nama Lengkap',
    'Asal Instansi',
    'Nomor HP',
    'Event',
    'Waktu Pendaftaran',
    'Status Undian'
  ];

  const dataRows = rows.map((row, idx) => [
    idx + 1,
    row.fullName,
    row.institution,
    row.phone,
    row.eventName,
    new Date(row.createdAt).toLocaleString('id-ID'),
    row.drawName ? `Menang (${row.drawName})` : 'Belum Menang'
  ]);

  const buffer = buildXlsxBuffer('Data Peserta', headers, dataRows);

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="peserta-presensi.xlsx"`
    }
  });
}
