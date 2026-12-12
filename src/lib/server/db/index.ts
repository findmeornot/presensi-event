import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const dataDirectory = resolve(process.cwd(), 'data');

mkdirSync(dataDirectory, { recursive: true });

const databasePath = resolve(dataDirectory, 'database.sqlite');

const sqlite = new Database(databasePath);

sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');
sqlite.pragma('busy_timeout = 5000');

export { sqlite };
export const db = drizzle(sqlite, { schema });
