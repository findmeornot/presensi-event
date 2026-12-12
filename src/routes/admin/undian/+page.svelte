<script lang="ts">
  import { enhance } from '$app/forms';
  import { goto, invalidateAll } from '$app/navigation';
  import SpinWheel, { type WheelCandidate } from '../../../lib/components/SpinWheel.svelte';
  import { formatDateTime } from '../../../lib/utils/format';

  interface WinnerResult {
    id: number;
    drawId: number;
    drawName: string;
    participantId: number;
    fullName: string;
    institution: string;
    phone: string;
    createdAt: string;
  }

  let { data, form } = $props();

  let spinning = $state(false);
  let targetWinnerId = $state<number | null>(null);
  let frozenCandidates = $state<WheelCandidate[] | null>(null);
  let pendingWinner = $state<WinnerResult | null>(null);
  let revealedWinner = $state<WinnerResult | null>(null);
  let spinError = $state<string | null>(null);

  let showCreateDrawModal = $state(false);
  let showResetModal = $state<'draw' | 'event' | null>(null);
  let creatingDraw = $state(false);
  let resetting = $state(false);

  const activeCandidates = $derived(
    frozenCandidates ?? data.eligibleParticipants
  );

  function onEventChange(e: Event) {
    const val = (e.currentTarget as HTMLSelectElement).value;
    if (val) {
      revealedWinner = null;
      spinError = null;
      goto(`/admin/undian?eventId=${val}`);
    }
  }

  function onDrawChange(e: Event) {
    const val = (e.currentTarget as HTMLSelectElement).value;
    if (val && data.selectedEvent) {
      revealedWinner = null;
      spinError = null;
      goto(`/admin/undian?eventId=${data.selectedEvent.id}&drawId=${val}`);
    }
  }

  async function startSpin() {
    if (!data.selectedDraw || data.eligibleParticipants.length === 0 || spinning) return;
    spinError = null;
    revealedWinner = null;
    pendingWinner = null;
    targetWinnerId = null;
    frozenCandidates = [...data.eligibleParticipants];
    spinning = true;

    try {
      const res = await fetch(`/api/admin/draws/${data.selectedDraw.id}/spin`, {
        method: 'POST'
      });
      const payload = await res.json();

      if (!res.ok) {
        spinError = payload.error ?? 'Gagal menentukan pemenang.';
        spinning = false;
        frozenCandidates = null;
        await invalidateAll();
        return;
      }

      pendingWinner = payload.winner;
      targetWinnerId = payload.winner.participantId;
    } catch {
      spinError = 'Terjadi kesalahan jaringan saat menghubungi server.';
      spinning = false;
      frozenCandidates = null;
    }
  }

  async function handleSpinComplete() {
    spinning = false;
    targetWinnerId = null;
    revealedWinner = pendingWinner;
    pendingWinner = null;
    frozenCandidates = null;
    await invalidateAll();
  }
</script>

<svelte:head>
  <title>Undian & Spin Wheel — Presensi Digital</title>
</svelte:head>

<div class="space-y-6">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900">
        Undian Digital & Spin Wheel
      </h1>
      <p class="mt-1 text-sm text-slate-500">
        Peserta yang sudah menang otomatis dikeluarkan dari seluruh sesi undian pada event yang sama.
      </p>
    </div>

    {#if data.selectedEvent}
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={spinning}
          onclick={() => (showCreateDrawModal = true)}
          class="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:opacity-50"
        >
          + Sesi Undian Baru
        </button>
        <a
          href="/api/admin/export/winners?eventId={data.selectedEvent.id}"
          class="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
        >
          Ekspor Hasil (.xlsx)
        </a>
      </div>
    {/if}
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
      <p class="text-base font-semibold text-slate-800">Belum ada event tersedia</p>
      <p class="mt-1 text-sm text-slate-500">
        Buat event terlebih dahulu di menu Manajemen Event.
      </p>
      <a
        href="/admin/events"
        class="mt-4 inline-block rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
      >
        Ke Manajemen Event
      </a>
    </div>
  {:else}
    <!-- Event & Draw Selectors -->
    <div class="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2">
      <div>
        <label for="select-event" class="block text-xs font-semibold text-slate-500 uppercase">
          Pilih Event
        </label>
        <select
          id="select-event"
          disabled={spinning}
          value={String(data.selectedEvent?.id ?? '')}
          onchange={onEventChange}
          class="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium focus:border-blue-600 focus:outline-none disabled:opacity-60"
        >
          {#each data.events as ev (ev.id)}
            <option value={String(ev.id)}>
              {ev.name} ({ev.isActive ? 'Aktif' : 'Nonaktif'})
            </option>
          {/each}
        </select>
      </div>

      <div>
        <label for="select-draw" class="block text-xs font-semibold text-slate-500 uppercase">
          Pilih Sesi Undian
        </label>
        {#if data.draws.length === 0}
          <div class="mt-1.5 flex items-center justify-between rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-sm text-slate-500">
            <span>Belum ada sesi undian</span>
            <button
              type="button"
              onclick={() => (showCreateDrawModal = true)}
              class="font-semibold text-blue-700 hover:underline"
            >
              Buat Sesi
            </button>
          </div>
        {:else}
          <select
            id="select-draw"
            disabled={spinning}
            value={String(data.selectedDraw?.id ?? '')}
            onchange={onDrawChange}
            class="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium focus:border-blue-600 focus:outline-none disabled:opacity-60"
          >
            {#each data.draws as d (d.id)}
              <option value={String(d.id)}>{d.name}</option>
            {/each}
          </select>
        {/if}
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-12">
      <!-- Spin Wheel Panel -->
      <section
        class="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7"
      >
        <div class="w-full text-center">
          <span
            class="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
          >
            {data.selectedDraw ? data.selectedDraw.name : 'Pilih atau buat sesi undian'}
          </span>
          <p class="mt-2 text-xs text-slate-500">
            Kandidat memenuhi syarat:
            <span class="font-semibold text-slate-800">{activeCandidates.length}</span> peserta
          </p>
        </div>

        <div class="my-4 w-full">
          <SpinWheel
            candidates={activeCandidates}
            {spinning}
            {targetWinnerId}
            onSpinComplete={handleSpinComplete}
          />
        </div>

        {#if spinError}
          <div
            role="alert"
            class="mb-4 w-full rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-sm text-rose-800"
          >
            {spinError}
          </div>
        {/if}

        {#if revealedWinner}
          <div
            class="mb-4 w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center"
          >
            <p class="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
              Selamat Kepada Pemenang ({revealedWinner.drawName})
            </p>
            <p class="mt-1 text-2xl font-bold text-emerald-950">
              {revealedWinner.fullName}
            </p>
            <p class="mt-0.5 text-sm text-emerald-800">
              {revealedWinner.institution} &bull; {revealedWinner.phone}
            </p>
          </div>
        {/if}

        {#if data.eligibleParticipants.length === 0 && !spinning}
          <div class="w-full rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-800">
            Tidak ada kandidat tersisa untuk diundi pada event ini.
          </div>
        {/if}

        <div class="mt-2 flex w-full flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={!data.selectedDraw || data.eligibleParticipants.length === 0 || spinning}
            onclick={startSpin}
            class="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {#if spinning}
              <span
                class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
              ></span>
              Mengundi...
            {:else}
              Mulai Undian
            {/if}
          </button>

          {#if data.selectedDraw && data.winnerHistory.length > 0 && !spinning}
            <button
              type="button"
              onclick={() => (showResetModal = 'draw')}
              class="rounded-xl border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
            >
              Reset Sesi Ini
            </button>
            <button
              type="button"
              onclick={() => (showResetModal = 'event')}
              class="rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset Semua Undian Event
            </button>
          {/if}
        </div>
      </section>

      <!-- Eligible Candidates & Winner History -->
      <div class="space-y-6 lg:col-span-5">
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="text-base font-semibold text-slate-900">
              Peserta Belum Menang
            </h2>
            <span class="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {data.eligibleParticipants.length}
            </span>
          </div>

          {#if data.eligibleParticipants.length === 0}
            <p class="py-6 text-center text-sm text-slate-500">
              Tidak ada kandidat tersisa.
            </p>
          {:else}
            <ul class="max-h-60 divide-y divide-slate-100 overflow-y-auto pr-1">
              {#each data.eligibleParticipants as c (c.id)}
                <li class="flex items-center justify-between gap-2 py-2 text-sm">
                  <div class="min-w-0">
                    <p class="truncate font-medium text-slate-900">{c.fullName}</p>
                    <p class="truncate text-xs text-slate-500">{c.institution}</p>
                  </div>
                  <span class="shrink-0 font-mono text-xs text-slate-400">{c.phone}</span>
                </li>
              {/each}
            </ul>
          {/if}
        </section>

        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="text-base font-semibold text-slate-900">Riwayat Pemenang</h2>
            <span class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {data.winnerHistory.length}
            </span>
          </div>

          {#if data.winnerHistory.length === 0}
            <p class="py-6 text-center text-sm text-slate-500">
              Belum ada pemenang pada event ini.
            </p>
          {:else}
            <ul class="max-h-72 divide-y divide-slate-100 overflow-y-auto pr-1">
              {#each data.winnerHistory as w (w.id)}
                <li class="py-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <p class="truncate text-sm font-semibold text-slate-900">{w.fullName}</p>
                    <span class="shrink-0 rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                      {w.drawName}
                    </span>
                  </div>
                  <p class="text-xs text-slate-500">{w.institution} &bull; {w.phone}</p>
                  <p class="text-[11px] text-slate-400">{formatDateTime(w.createdAt)}</p>
                </li>
              {/each}
            </ul>
          {/if}
        </section>
      </div>
    </div>
  {/if}
</div>

<!-- Create Draw Modal -->
{#if showCreateDrawModal && data.selectedEvent}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 class="text-lg font-bold text-slate-900">Buat Sesi Undian Baru</h2>
      <p class="mt-1 text-xs text-slate-500">Event: {data.selectedEvent.name}</p>

      <form
        method="POST"
        action="?/createDraw"
        use:enhance={() => {
          creatingDraw = true;
          return async ({ update }) => {
            await update();
            creatingDraw = false;
            showCreateDrawModal = false;
          };
        }}
        class="mt-4 space-y-4"
      >
        <input type="hidden" name="eventId" value={data.selectedEvent.id} />
        <div>
          <label for="draw-name" class="block text-sm font-medium text-slate-700">
            Nama Undian <span class="text-rose-600">*</span>
          </label>
          <input
            id="draw-name"
            name="name"
            type="text"
            required
            placeholder="Contoh: Doorprize Utama / Hadiah Hiburan 1"
            class="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          />
        </div>

        <div class="flex justify-end gap-2">
          <button
            type="button"
            onclick={() => (showCreateDrawModal = false)}
            class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={creatingDraw}
            class="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {creatingDraw ? 'Menyimpan...' : 'Buat Sesi'}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- Reset Confirmation Modal -->
{#if showResetModal && data.selectedEvent}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 class="text-lg font-bold text-slate-900">
        {showResetModal === 'draw'
          ? 'Reset Pemenang Sesi Ini?'
          : 'Reset Semua Undian Event?'}
      </h2>
      <p class="mt-2 text-sm text-slate-600">
        {#if showResetModal === 'draw' && data.selectedDraw}
          Seluruh pemenang pada sesi
          <span class="font-semibold text-slate-900">{data.selectedDraw.name}</span> akan
          dihapus sehingga peserta tersebut dapat diundi kembali.
        {:else}
          Seluruh riwayat pemenang di semua sesi untuk event
          <span class="font-semibold text-slate-900">{data.selectedEvent.name}</span> akan
          dihapus secara permanen.
        {/if}
      </p>

      <form
        method="POST"
        action={showResetModal === 'draw' ? '?/resetDraw' : '?/resetEventDraws'}
        use:enhance={() => {
          resetting = true;
          return async ({ update }) => {
            await update();
            resetting = false;
            showResetModal = null;
            revealedWinner = null;
          };
        }}
        class="mt-6 flex justify-end gap-2"
      >
        {#if showResetModal === 'draw' && data.selectedDraw}
          <input type="hidden" name="drawId" value={data.selectedDraw.id} />
        {:else}
          <input type="hidden" name="eventId" value={data.selectedEvent.id} />
        {/if}
        <button
          type="button"
          onclick={() => (showResetModal = null)}
          class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={resetting}
          class="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {resetting ? 'Mereset...' : 'Ya, Reset'}
        </button>
      </form>
    </div>
  </div>
{/if}
