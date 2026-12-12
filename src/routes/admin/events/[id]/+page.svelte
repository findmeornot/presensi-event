<script lang="ts">
  import { enhance } from '$app/forms';
  import { page } from '$app/state';
  import { formatDateTime } from '../../../../lib/utils/format';

  let { data, form } = $props();
  let saving = $state(false);
  let showDeleteModal = $state(false);
  let copied = $state(false);
  let downloadingQr = $state(false);

  const presensiUrl = $derived(`${page.url.origin}/presensi/${data.event.slug}`);
  const qrUrl = $derived(
    `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(presensiUrl)}`
  );

  async function copyLink() {
    await navigator.clipboard.writeText(presensiUrl);
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }

  async function downloadQr() {
    downloadingQr = true;
    try {
      const res = await fetch(qrUrl);
      if (!res.ok) throw new Error('Gagal mengunduh QR.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-${data.event.slug}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(qrUrl, '_blank', 'noopener,noreferrer');
    } finally {
      downloadingQr = false;
    }
  }
</script>

<svelte:head>
  <title>{data.event.name} — Detail Event | Presensi Digital</title>
</svelte:head>

<div class="space-y-6">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <a href="/admin/events" class="text-xs font-medium text-blue-700 hover:underline">
        &larr; Kembali ke Daftar Event
      </a>
      <h1 class="mt-1 text-2xl font-bold tracking-tight text-slate-900">
        {data.event.name}
      </h1>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        onclick={copyLink}
        class="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        {copied ? 'Link Tersalin!' : 'Salin Link Presensi'}
      </button>
      <a
        href="/presensi/{data.event.slug}"
        target="_blank"
        rel="noopener noreferrer"
        class="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        Buka Halaman Presensi
      </a>
      <a
        href="/admin/undian?eventId={data.event.id}"
        class="rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
      >
        Mulai Undian
      </a>
    </div>
  </div>

  {#if form?.error}
    <div class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
      {form.error}
    </div>
  {:else if form?.success && form.message}
    <div
      class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
    >
      {form.message}
    </div>
  {/if}

  <!-- Event Stats -->
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <p class="text-xs font-medium text-slate-500 uppercase">Total Peserta</p>
      <p class="mt-1 text-2xl font-bold text-slate-900">{data.stats.participantCount}</p>
    </div>
    <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <p class="text-xs font-medium text-slate-500 uppercase">Sesi Undian</p>
      <p class="mt-1 text-2xl font-bold text-slate-900">{data.stats.drawCount}</p>
    </div>
    <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <p class="text-xs font-medium text-slate-500 uppercase">Sudah Menang</p>
      <p class="mt-1 text-2xl font-bold text-emerald-700">{data.stats.winnerCount}</p>
    </div>
    <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <p class="text-xs font-medium text-slate-500 uppercase">Kandidat Tersisa</p>
      <p class="mt-1 text-2xl font-bold text-blue-700">{data.stats.eligibleCount}</p>
    </div>
  </div>

  <div class="grid gap-6 lg:grid-cols-3">
    <!-- Edit Form -->
    <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
      <h2 class="text-base font-semibold text-slate-900">Edit Informasi Event</h2>

      <form
        method="POST"
        action="?/update"
        use:enhance={() => {
          saving = true;
          return async ({ update }) => {
            await update();
            saving = false;
          };
        }}
        class="mt-4 space-y-4"
      >
        <div>
          <label for="name" class="block text-sm font-medium text-slate-700">Nama Event</label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={data.event.name}
            class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          />
        </div>

        <div>
          <label for="slug" class="block text-sm font-medium text-slate-700">Slug URL</label>
          <input
            id="slug"
            name="slug"
            type="text"
            required
            value={data.event.slug}
            class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          />
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="eventDate" class="block text-sm font-medium text-slate-700">
              Tanggal Pelaksanaan
            </label>
            <input
              id="eventDate"
              name="eventDate"
              type="date"
              required
              value={data.event.eventDate}
              class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
            />
          </div>
          <div>
            <label for="location" class="block text-sm font-medium text-slate-700">Lokasi</label>
            <input
              id="location"
              name="location"
              type="text"
              value={data.event.location ?? ''}
              class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label for="description" class="block text-sm font-medium text-slate-700">
            Deskripsi
          </label>
          <textarea
            id="description"
            name="description"
            rows="3"
            class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          >{data.event.description ?? ''}</textarea>
        </div>

        <label class="flex items-center gap-2.5 text-sm text-slate-700">
          <input
            type="checkbox"
            name="isActive"
            checked={data.event.isActive}
            class="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
          />
          Event aktif (presensi dibuka)
        </label>

        <div class="flex items-center justify-between pt-2">
          <button
            type="button"
            onclick={() => (showDeleteModal = true)}
            class="rounded-xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
          >
            Hapus Event
          </button>
          <button
            type="submit"
            disabled={saving}
            class="rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </section>

    <!-- Right Column: QR Code & Recent Participants -->
    <div class="space-y-6">
      <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 class="text-base font-semibold text-slate-900">QR Code Presensi</h2>
        <p class="mt-1 text-xs text-slate-500">
          Scan QR ini untuk membuka halaman presensi event secara langsung.
        </p>

        <div class="mt-4 flex justify-center">
          <div class="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <img
              src={qrUrl}
              alt="QR Code Presensi {data.event.name}"
              width="200"
              height="200"
              class="h-44 w-44 rounded-lg object-contain"
            />
          </div>
        </div>

        <p class="mt-3 truncate rounded-lg bg-slate-50 px-3 py-2 text-center font-mono text-[11px] text-slate-600">
          {presensiUrl}
        </p>

        <div class="mt-4 flex gap-2">
          <button
            type="button"
            onclick={copyLink}
            class="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {copied ? 'Tersalin!' : 'Salin Link'}
          </button>
          <button
            type="button"
            disabled={downloadingQr}
            onclick={downloadQr}
            class="flex-1 rounded-xl bg-blue-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {downloadingQr ? 'Mengunduh...' : 'Unduh QR'}
          </button>
        </div>
      </section>

      <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-base font-semibold text-slate-900">Peserta Terbaru</h2>
          <a
            href="/admin/peserta?eventId={data.event.id}"
            class="text-xs font-medium text-blue-700 hover:underline"
          >
            Semua Peserta
          </a>
        </div>

        {#if data.recentParticipants.length === 0}
          <p class="py-8 text-center text-sm text-slate-500">Belum ada peserta.</p>
        {:else}
          <ul class="divide-y divide-slate-100">
            {#each data.recentParticipants as p (p.id)}
              <li class="py-2.5">
                <p class="text-sm font-medium text-slate-900">{p.fullName}</p>
                <p class="text-xs text-slate-500">{p.institution} &bull; {p.phone}</p>
                <p class="text-[11px] text-slate-400">{formatDateTime(p.createdAt)}</p>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    </div>
  </div>
</div>

{#if showDeleteModal}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 class="text-lg font-bold text-slate-900">Konfirmasi Hapus Event</h2>
      <p class="mt-2 text-sm text-slate-600">
        Hapus permanen event <span class="font-semibold">{data.event.name}</span> beserta
        seluruh {data.stats.participantCount} peserta dan {data.stats.winnerCount} pemenang?
      </p>
      <form method="POST" action="?/delete" class="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onclick={() => (showDeleteModal = false)}
          class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="submit"
          class="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
        >
          Ya, Hapus Permanen
        </button>
      </form>
    </div>
  </div>
{/if}
