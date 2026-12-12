# Presensi Digital

Aplikasi sistem presensi peserta kegiatan sekaligus sistem undian digital (**Spin Wheel**) multi-event untuk berbagai kegiatan.

## Fitur Utama

- **Multi-Event**: Kelola banyak kegiatan dengan slug URL unik (contoh: `/presensi/evaluasi-apresiasi-2026`), data peserta dan pemenang terisolasi per event.
- **Presensi Publik Responsif**: Peserta tidak perlu membuat akun, cukup mengisi Nama Lengkap, Asal Instansi, dan Nomor HP. Nomor HP dinormalisasi dan dicegah dari pendaftaran ganda dalam event yang sama.
- **Dashboard & Portal Admin**:
  - Statistik ringkas (total event, event aktif, total peserta, total pemenang) dan aktivitas terbaru.
  - Manajemen Event (buat, edit, aktif/nonaktifkan, salin link presensi, hapus dengan konfirmasi dan integritas data).
  - Manajemen Peserta (pencarian nama/instansi/HP, filter event, hapus dengan perlindungan riwayat undian, ekspor Excel `.xlsx`).
- **Spin Wheel Digital (Canvas API)**:
  - Beberapa sesi undian dalam satu event.
  - Pemilihan pemenang acak merata (`crypto.randomInt`) di server menggunakan transaksi SQLite `BEGIN IMMEDIATE` dan constraint unik `(event_id, participant_id)` sehingga aman terhadap undian bersamaan dan mencegah pemenang ganda lintas seluruh sesi dalam satu event.
  - Reset undian khusus admin dengan konfirmasi, riwayat pemenang, serta ekspor hasil undian ke Excel `.xlsx`.
- **Keamanan**: Autentikasi admin dengan password hash `scrypt`, session cookie `HttpOnly`, proteksi rute `/admin/*` dan `/api/admin/*` via `hooks.server.ts`.

## Teknologi

- SvelteKit 3 (konfigurasi plugin Vite, tanpa `svelte.config.js`)
- Svelte 5 (Runes)
- TypeScript (strict mode)
- Tailwind CSS 4
- SQLite + `better-sqlite3` + Drizzle ORM
- HTML5 Canvas API untuk Spin Wheel

## Instalasi & Konfigurasi

1. **Install dependencies**

   ```sh
   npm install
   ```

2. **Konfigurasi Environment Variable**

   Salin `.env.example` menjadi `.env`:

   ```sh
   cp .env.example .env
   ```

   Pastikan variabel berikut terisi:

   ```env
   DATABASE_URL=./data/database.sqlite
   SESSION_SECRET=ganti-dengan-string-acak-yang-panjang-dan-aman
   ```

3. **Migrasi Database**

   Jalankan migrasi Drizzle untuk membuat atau memperbarui tabel SQLite:

   ```sh
   npm run db:migrate
   ```

   *(Jika mengubah `src/lib/server/db/schema.ts`, generate migrasi baru terlebih dahulu dengan `npm run db:generate`.)*

4. **Membuat Akun Admin**

   Buat akun admin pertama melalui CLI:

   ```sh
   npm run admin:create -- --username admin --password "PasswordKuat123" --name "Admin Presensi"
   ```

   Perintah yang sama juga dapat digunakan untuk memperbarui nama dan password akun admin yang sudah ada.

## Menjalankan Aplikasi

- **Mode Pengembangan**:
  ```sh
  npm run dev
  ```
- **Pemeriksaan Tipe & Svelte**:
  ```sh
  npm run check
  ```
- **Build Produksi**:
  ```sh
  npm run build
  ```
- **Preview Hasil Build**:
  ```sh
  npm run preview
  ```

## Deployment

1. Pastikan `adapter` di `vite.config.ts` sesuai dengan target server Anda (misalnya `@sveltejs/adapter-node` untuk VPS/Docker/Node server, atau adapter platform terkait).
2. Pastikan direktori `data/` bersifat persisten (persistent volume) agar file `database.sqlite` tidak hilang saat deploy ulang.
3. Set environment variable `SESSION_SECRET` dan `DATABASE_URL` di environment produksi.
4. Jalankan `npm run db:migrate` sebelum menyalakan server produksi, serta pastikan minimal satu akun admin telah dibuat menggunakan `npm run admin:create`.
