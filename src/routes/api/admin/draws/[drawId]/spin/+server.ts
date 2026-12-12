import { randomInt } from 'node:crypto';
import { json } from '@sveltejs/kit';
import { db, sqlite } from '../../../../../../lib/server/db/index';
import { parsePositiveInt } from '../../../../../../lib/server/validation';

interface DrawRow {
  id: number;
  event_id: number;
  name: string;
}

interface CandidateRow {
  id: number;
  full_name: string;
  institution: string;
  phone: string;
}

export async function POST({ params, locals }) {
  if (!locals.admin) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const drawId = parsePositiveInt(params.drawId);
  if (!drawId) {
    return json({ error: 'ID sesi undian tidak valid.' }, { status: 400 });
  }

  const runSpin = sqlite.transaction(() => {
    const draw = sqlite
      .prepare('SELECT id, event_id, name FROM draws WHERE id = ?')
      .get(drawId) as DrawRow | undefined;

    if (!draw) {
      return { status: 404 as const, body: { error: 'Sesi undian tidak ditemukan.' } };
    }

    const eligible = sqlite
      .prepare(
        `SELECT p.id, p.full_name, p.institution, p.phone
         FROM participants p
         WHERE p.event_id = ?
           AND NOT EXISTS (
             SELECT 1 FROM winners w
             WHERE w.event_id = p.event_id AND w.participant_id = p.id
           )
         ORDER BY p.id ASC`
      )
      .all(draw.event_id) as CandidateRow[];

    if (eligible.length === 0) {
      return {
        status: 409 as const,
        body: { error: 'Tidak ada kandidat tersisa untuk event ini.' }
      };
    }

    const chosenIndex = randomInt(0, eligible.length);
    const chosen = eligible[chosenIndex];
    const nowIso = new Date().toISOString();

    const insertResult = sqlite
      .prepare(
        'INSERT INTO winners (draw_id, event_id, participant_id, created_at) VALUES (?, ?, ?, ?)'
      )
      .run(draw.id, draw.event_id, chosen.id, nowIso);

    return {
      status: 200 as const,
      body: {
        winner: {
          id: Number(insertResult.lastInsertRowid),
          drawId: draw.id,
          drawName: draw.name,
          participantId: chosen.id,
          fullName: chosen.full_name,
          institution: chosen.institution,
          phone: chosen.phone,
          createdAt: nowIso
        },
        remainingCount: eligible.length - 1
      }
    };
  });

  // Use IMMEDIATE transaction so concurrent spin requests serialize cleanly
  try {
    const result = runSpin.immediate();
    return json(result.body, { status: result.status });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memproses undian.';
    return json({ error: message }, { status: 500 });
  }
}

// Keep db imported so drizzle types/connection are initialized
void db;
