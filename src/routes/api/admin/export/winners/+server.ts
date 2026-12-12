import { and, desc, eq, type SQL } from 'drizzle-orm';
import { db } from '../../../../../lib/server/db/index';
import { draws, events, participants, winners } from '../../../../../lib/server/db/schema';
import { parsePositiveInt } from '../../../../../lib/server/validation';
import { buildXlsxBuffer } from '../../../../../lib/server/xlsx';

export async function GET({ url, locals }) {
  if (!locals.admin) {
    return new Response('Unauthorized', { status: 401 });
  }

  const eventId = parsePositiveInt(url.searchParams.get('eventId'));
  const drawId = parsePositiveInt(url.searchParams.get('drawId'));

  const conditions: SQL[] = [];
  if (eventId) conditions.push(eq(winners.eventId, eventId));
  if (drawId) conditions.push(eq(winners.drawId, drawId));

  const rows = db
    .select({
      eventName: events.name,
      drawName: draws.name,
      fullName: participants.fullName,
      institution: participants.institution,
      phone: participants.phone,
      createdAt: winners.createdAt
    })
    .from(winners)
    .innerJoin(draws, eq(winners.drawId, draws.id))
    .innerJoin(events, eq(winners.eventId, events.id))
    .innerJoin(participants, eq(winners.participantId, participants.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(winners.createdAt), desc(winners.id))
    .all();

  const headers = [
    'No',
    'Event',
    'Sesi Undian',
    'Nama Pemenang',
    'Asal Instansi',
    'Nomor HP',
    'Waktu Menang'
  ];

  const dataRows = rows.map((row, idx) => [
    idx + 1,
    row.eventName,
    row.drawName,
    row.fullName,
    row.institution,
    row.phone,
    new Date(row.createdAt).toLocaleString('id-ID')
  ]);

  const buffer = buildXlsxBuffer('Hasil Undian', headers, dataRows);

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="hasil-undian.xlsx"`
    }
  });
}
