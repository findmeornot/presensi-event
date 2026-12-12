import { randomBytes, scryptSync } from 'node:crypto';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';

const args = process.argv.slice(2);
const argMap = new Map();
for (let i = 0; i < args.length; i += 2) {
  const key = args[i];
  const val = args[i + 1];
  if (key?.startsWith('--') && val !== undefined) {
    argMap.set(key.slice(2), val);
  }
}

const username = (argMap.get('username') || process.env.ADMIN_USERNAME || '').trim();
const password = argMap.get('password') || process.env.ADMIN_PASSWORD || '';
const name = (argMap.get('name') || process.env.ADMIN_NAME || 'Administrator').trim();

if (!username || !password) {
  console.error(
    'Penggunaan: npm run admin:create -- --username <username> --password <password> [--name "Nama Admin"]'
  );
  console.error(
    'Atau set environment variable ADMIN_USERNAME dan ADMIN_PASSWORD.'
  );
  process.exit(1);
}

if (password.length < 8) {
  console.error('Password minimal 8 karakter.');
  process.exit(1);
}

const salt = randomBytes(16).toString('hex');
const derived = scryptSync(password, salt, 64).toString('hex');
const passwordHash = `scrypt:${salt}:${derived}`;

const dbPath = resolve(process.cwd(), 'data', 'database.sqlite');
const sqlite = new Database(dbPath);
sqlite.pragma('foreign_keys = ON');

const existing = sqlite
  .prepare('SELECT id FROM admins WHERE username = ?')
  .get(username);

if (existing) {
  sqlite
    .prepare('UPDATE admins SET name = ?, password_hash = ? WHERE username = ?')
    .run(name, passwordHash, username);
  console.log(`Akun admin "${username}" berhasil diperbarui.`);
} else {
  sqlite
    .prepare(
      'INSERT INTO admins (username, name, password_hash, created_at) VALUES (?, ?, ?, ?)'
    )
    .run(username, name, passwordHash, new Date().toISOString());
  console.log(`Akun admin "${username}" berhasil dibuat.`);
}
