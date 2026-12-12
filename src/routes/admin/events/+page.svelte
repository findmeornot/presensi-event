<script lang="ts">
  import { enhance } from '$app/forms';
  import { formatEventDate } from '../../../lib/utils/format';

  let { data, form } = $props();

  let showCreateModal = $state(false);
  let deleteTarget = $state<{
    id: number;
    name: string;
    participantCount: number;
    winnerCount: number;
  } | null>(null);
  let copiedSlug = $state<string | null>(null);

  let newName = $state('');
  let newSlug = $state('');
  let slugEditedManually = $state(false);
  let submitting = $state(false);

  function toSlug(val: string): string {
    return val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function onNameInput(e: Event) {
    newName = (e.currentTarget as HTMLInputElement).value;
    if (!slugEditedManually) {
      newSlug = toSlug(newName);
    }
  }

  async function copyPresensiLink(slug: string) {
    const url = `${window.location.origin}/presensi/${slug}`;
    await navigator.clipboard.writeText(url);
    copiedSlug = slug;
    setTimeout(() => {
      if (copiedSlug === slug) copiedSlug = null;
    }, 2000);
  }
</script>

<svelte:head>
  <title>Manajemen Event — Presensi Digital</title>
</svelte:head>

<div class="space-y-6">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900">Manajemen Event</h1>
      <p class="mt-1 text-sm text-slate-500">
        Buat, kelola, aktifkan, dan pantau berbagai kegiatan atau event.
      </p>
    </div>
    <button
      type="button"
      onclick={() => {
        newName = '';
        newSlug = '';
        slugEditedManually = false;
        showCreateModal = true;
      }}
      class="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
    >
      + Buat Event Baru
    </button>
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

  {#if data.events.length === 0}
    <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <p class="text-base font-semibold text-slate-800">Belum ada event</p>
      <p class="mt-1 text-sm text-slate-500">
        Klik tombol "Buat Event Baru" untuk menambahkan event pertama Anda.
      </p>
    </div>
  {:else}
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead class="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th class="px-5 py-3.5">Event</th>
              <th class="px-5 py-3.5">Tanggal & Lokasi</th>
              <th class="px-5 py-3.5">Peserta / Pemenang</th>
              <th class="px-5 py-3.5">Status</th>
              <th class="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            {#each data.events as ev (ev.id)}
              <tr class="hover:bg-slate-50/70">
                <td class="px-5 py-4">
                  <a
                    href="/admin/events/{ev.id}"
                    class="font-semibold text-slate-900 hover:text-blue-700"
                  >
                    {ev.name}
                  </a>
                  <div class="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <code class="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                      /presensi/{ev.slug}
                    </code>
                    <button
                      type="button"
                      onclick={() => copyPresensiLink(ev.slug)}
                      class="font-medium text-blue-700 hover:underline"
                    >
                      {copiedSlug === ev.slug ? 'Tersalin!' : 'Salin Link'}
                    </button>
                  </div>
                </td>
                <td class="px-5 py-4 text-slate-600">
                  <div>{formatEventDate(ev.eventDate)}</div>
                  {#if ev.location}
                    <div class="text-xs text-slate-400">{ev.location}</div>
                  {/if}
                </td>
                <td class="px-5 py-4">
                  <div class="font-medium text-slate-800">{ev.participantCount} peserta</div>
                  <div class="text-xs text-slate-500">
                    {ev.drawCount} sesi &bull; {ev.winnerCount} pemenang
                  </div>
                </td>
                <td class="px-5 py-4">
                  <form method="POST" action="?/toggleActive" use:enhance>
                    <input type="hidden" name="eventId" value={ev.id} />
                    <button
                      type="submit"
                      class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold transition {ev.isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}"
                    >
                      {ev.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </form>
                </td>
                <td class="px-5 py-4">
                  <div class="flex items-center justify-end gap-2">
                    <a
                      href="/presensi/{ev.slug}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Presensi
                    </a>
                    <a
                      href="/admin/undian?eventId={ev.id}"
                      class="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
                    >
                      Undian
                    </a>
                    <a
                      href="/admin/events/{ev.id}"
                      class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Detail
                    </a>
                    <button
                      type="button"
                      onclick={() =>
                        (deleteTarget = {
                          id: ev.id,
                          name: ev.name,
                          participantCount: ev.participantCount,
                          winnerCount: ev.winnerCount
                        })}
                      class="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  {/if}
</div>

<!-- Create Event Modal -->
{#if showCreateModal}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
      <div class="flex items-center justify-between border-b border-slate-100 pb-4">
        <h2 class="text-lg font-bold text-slate-900">Buat Event Baru</h2>
        <button
          type="button"
          onclick={() => (showCreateModal = false)}
          class="text-sm text-slate-500 hover:text-slate-800"
        >
          Tutup
        </button>
      </div>

      <form
        method="POST"
        action="?/create"
        use:enhance={() => {
          submitting = true;
          return async ({ result, update }) => {
            await update();
            submitting = false;
            if (result.type === 'success') {
              showCreateModal = false;
            }
          };
        }}
        class="mt-4 space-y-4"
      >
        <div>
          <label for="ev-name" class="block text-sm font-medium text-slate-700">
            Nama Event <span class="text-rose-600">*</span>
          </label>
          <input
            id="ev-name"
            name="name"
            type="text"
            required
            value={newName}
            oninput={onNameInput}
            placeholder="Contoh: Seminar Nasional AI 2026"
            class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          />
        </div>

        <div>
          <label for="ev-slug" class="block text-sm font-medium text-slate-700">
            Slug URL <span class="text-rose-600">*</span>
          </label>
          <div class="mt-1 flex items-center rounded-xl border border-slate-300 bg-slate-50 px-3">
            <span class="text-xs text-slate-500">/presensi/</span>
            <input
              id="ev-slug"
              name="slug"
              type="text"
              required
              bind:value={newSlug}
              oninput={() => (slugEditedManually = true)}
              placeholder="seminar-nasional-ai-2026"
              class="w-full bg-transparent py-2 pl-1 text-sm text-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="ev-date" class="block text-sm font-medium text-slate-700">
              Tanggal Pelaksanaan <span class="text-rose-600">*</span>
            </label>
            <input
              id="ev-date"
              name="eventDate"
              type="date"
              required
              class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
            />
          </div>
          <div>
            <label for="ev-loc" class="block text-sm font-medium text-slate-700">
              Lokasi
            </label>
            <input
              id="ev-loc"
              name="location"
              type="text"
              placeholder="Aula Gedung / Online"
              class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label for="ev-desc" class="block text-sm font-medium text-slate-700">
            Deskripsi
          </label>
          <textarea
            id="ev-desc"
            name="description"
            rows="3"
            placeholder="Deskripsi singkat kegiatan..."
            class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          ></textarea>
        </div>

        <label class="flex items-center gap-2.5 text-sm text-slate-700">
          <input
            type="checkbox"
            name="isActive"
            checked
            class="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
          />
          Aktifkan pendaftaran presensi segera
        </label>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onclick={() => (showCreateModal = false)}
            class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            class="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Event'}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- Delete Confirmation Modal -->
{#if deleteTarget}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 class="text-lg font-bold text-slate-900">Hapus Event?</h2>
      <p class="mt-2 text-sm text-slate-600">
        Anda akan menghapus event <span class="font-semibold text-slate-900">{deleteTarget.name}</span>.
        {#if deleteTarget.participantCount > 0 || deleteTarget.winnerCount > 0}
          Tindakan ini juga akan menghapus
          <span class="font-semibold text-rose-700">
            {deleteTarget.participantCount} peserta dan {deleteTarget.winnerCount} data pemenang
          </span>
          secara permanen.
        {/if}
      </p>

      <form
        method="POST"
        action="?/delete"
        use:enhance={() => {
          submitting = true;
          return async ({ update }) => {
            await update();
            submitting = false;
            deleteTarget = null;
          };
        }}
        class="mt-6 flex justify-end gap-2"
      >
        <input type="hidden" name="eventId" value={deleteTarget.id} />
        <button
          type="button"
          onclick={() => (deleteTarget = null)}
          class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={submitting}
          class="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {submitting ? 'Menghapus...' : 'Ya, Hapus Event'}
        </button>
      </form>
    </div>
  </div>
{/if}
