<script lang="ts">
  import { enhance } from '$app/forms';
  import { formatDateTime } from '../../../lib/utils/format';

  let { data, form } = $props();
  let deleteTarget = $state<{ id: number; fullName: string } | null>(null);
  let deleting = $state(false);

  const exportUrl = $derived.by(() => {
    const params = new URLSearchParams();
    if (data.filters.eventId) params.set('eventId', data.filters.eventId);
    if (data.filters.q) params.set('q', data.filters.q);
    const qs = params.toString();
    return `/api/admin/export/participants${qs ? `?${qs}` : ''}`;
  });
</script>

<svelte:head>
  <title>Manajemen Peserta — Presensi Digital</title>
</svelte:head>

<div class="space-y-6">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900">Manajemen Peserta</h1>
      <p class="mt-1 text-sm text-slate-500">
        Cari, filter berdasarkan event, dan ekspor data peserta ke Excel.
      </p>
    </div>

    <a
      href={exportUrl}
      class="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
    >
      Ekspor Excel (.xlsx)
    </a>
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

  <!-- Filter & Search -->
  <form
    method="GET"
    class="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-12"
  >
    <div class="sm:col-span-5">
      <label for="q" class="sr-only">Cari peserta</label>
      <input
        id="q"
        name="q"
        type="search"
        value={data.filters.q}
        placeholder="Cari nama, instansi, atau nomor HP..."
        class="block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
      />
    </div>
    <div class="sm:col-span-4">
      <label for="eventId" class="sr-only">Filter event</label>
      <select
        id="eventId"
        name="eventId"
        value={data.filters.eventId}
        class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
      >
        <option value="">Semua Event</option>
        {#each data.events as ev (ev.id)}
          <option value={String(ev.id)}>{ev.name}</option>
        {/each}
      </select>
    </div>
    <div class="flex gap-2 sm:col-span-3">
      <button
        type="submit"
        class="flex-1 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
      >
        Terapkan
      </button>
      {#if data.filters.q || data.filters.eventId}
        <a
          href="/admin/peserta"
          class="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Reset
        </a>
      {/if}
    </div>
  </form>

  <!-- Table -->
  {#if data.participants.length === 0}
    <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <p class="text-base font-semibold text-slate-800">Tidak ada peserta ditemukan</p>
      <p class="mt-1 text-sm text-slate-500">
        Coba ubah kata kunci pencarian atau pilih event lain.
      </p>
    </div>
  {:else}
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div class="border-b border-slate-100 px-5 py-3 text-xs font-medium text-slate-500">
        Menampilkan {data.participants.length} peserta
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead class="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th class="px-5 py-3.5">Nama Lengkap</th>
              <th class="px-5 py-3.5">Instansi</th>
              <th class="px-5 py-3.5">Nomor HP</th>
              <th class="px-5 py-3.5">Event</th>
              <th class="px-5 py-3.5">Waktu Daftar</th>
              <th class="px-5 py-3.5">Status Undian</th>
              <th class="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            {#each data.participants as p (p.id)}
              <tr class="hover:bg-slate-50/70">
                <td class="px-5 py-3.5 font-medium text-slate-900">{p.fullName}</td>
                <td class="px-5 py-3.5 text-slate-600">{p.institution}</td>
                <td class="px-5 py-3.5 font-mono text-xs text-slate-700">{p.phone}</td>
                <td class="px-5 py-3.5 text-slate-600">{p.eventName}</td>
                <td class="px-5 py-3.5 text-xs text-slate-500">
                  {formatDateTime(p.createdAt)}
                </td>
                <td class="px-5 py-3.5">
                  {#if p.winnerId}
                    <span
                      class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                    >
                      Menang ({p.drawName})
                    </span>
                  {:else}
                    <span
                      class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                    >
                      Kandidat
                    </span>
                  {/if}
                </td>
                <td class="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onclick={() => (deleteTarget = { id: p.id, fullName: p.fullName })}
                    class="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  {/if}
</div>

{#if deleteTarget}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 class="text-lg font-bold text-slate-900">Hapus Peserta?</h2>
      <p class="mt-2 text-sm text-slate-600">
        Anda yakin ingin menghapus peserta
        <span class="font-semibold text-slate-900">{deleteTarget.fullName}</span>?
      </p>
      <form
        method="POST"
        action="?/delete"
        use:enhance={() => {
          deleting = true;
          return async ({ update }) => {
            await update();
            deleting = false;
            deleteTarget = null;
          };
        }}
        class="mt-6 flex justify-end gap-2"
      >
        <input type="hidden" name="participantId" value={deleteTarget.id} />
        <button
          type="button"
          onclick={() => (deleteTarget = null)}
          class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={deleting}
          class="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {deleting ? 'Menghapus...' : 'Ya, Hapus'}
        </button>
      </form>
    </div>
  </div>
{/if}
