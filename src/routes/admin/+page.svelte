<script lang="ts">
  import { formatDateTime } from '../../lib/utils/format';

  let { data } = $props();
</script>

<svelte:head>
  <title>Dashboard Admin — Presensi Digital</title>
</svelte:head>

<div class="space-y-6">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
      <p class="mt-1 text-sm text-slate-500">
        Ringkasan data event, peserta presensi, dan pemenang undian.
      </p>
    </div>
    <div class="flex flex-wrap gap-2">
      <a
        href="/admin/events"
        class="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
      >
        Kelola Event
      </a>
      <a
        href="/admin/undian"
        class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
      >
        Buka Spin Wheel
      </a>
    </div>
  </div>

  <!-- Stats Cards -->
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <p class="text-xs font-medium tracking-wide text-slate-500 uppercase">Total Event</p>
      <p class="mt-2 text-3xl font-bold text-slate-900">{data.stats.totalEvents}</p>
      <p class="mt-1 text-xs text-slate-500">Semua kegiatan terdaftar</p>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <p class="text-xs font-medium tracking-wide text-slate-500 uppercase">
        Event Aktif
      </p>
      <p class="mt-2 text-3xl font-bold text-blue-700">{data.stats.activeEvents}</p>
      <p class="mt-1 text-xs text-slate-500">Sedang membuka presensi</p>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <p class="text-xs font-medium tracking-wide text-slate-500 uppercase">
        Total Peserta
      </p>
      <p class="mt-2 text-3xl font-bold text-slate-900">
        {data.stats.totalParticipants}
      </p>
      <p class="mt-1 text-xs text-slate-500">Lintas seluruh event</p>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <p class="text-xs font-medium tracking-wide text-slate-500 uppercase">
        Total Pemenang
      </p>
      <p class="mt-2 text-3xl font-bold text-emerald-700">{data.stats.totalWinners}</p>
      <p class="mt-1 text-xs text-slate-500">Hasil undian tersimpan</p>
    </div>
  </div>

  <!-- Recent Activity -->
  <div class="grid gap-6 lg:grid-cols-2">
    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900">Pendaftaran Terbaru</h2>
        <a href="/admin/peserta" class="text-xs font-medium text-blue-700 hover:underline">
          Lihat Semua
        </a>
      </div>

      {#if data.recentRegistrations.length === 0}
        <p class="py-8 text-center text-sm text-slate-500">
          Belum ada peserta yang mendaftar.
        </p>
      {:else}
        <ul class="divide-y divide-slate-100">
          {#each data.recentRegistrations as reg (reg.id)}
            <li class="flex items-start justify-between gap-3 py-3">
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-slate-900">{reg.fullName}</p>
                <p class="truncate text-xs text-slate-500">
                  {reg.institution} &bull; {reg.eventName}
                </p>
              </div>
              <span class="shrink-0 text-xs text-slate-400">
                {formatDateTime(reg.createdAt)}
              </span>
            </li>
          {/each}
        </ul>
      {/if}
    </section>

    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900">Pemenang Undian Terbaru</h2>
        <a href="/admin/undian" class="text-xs font-medium text-blue-700 hover:underline">
          Buka Undian
        </a>
      </div>

      {#if data.recentWinners.length === 0}
        <p class="py-8 text-center text-sm text-slate-500">
          Belum ada pemenang undian yang tercatat.
        </p>
      {:else}
        <ul class="divide-y divide-slate-100">
          {#each data.recentWinners as win (win.id)}
            <li class="flex items-start justify-between gap-3 py-3">
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-slate-900">{win.fullName}</p>
                <p class="truncate text-xs text-slate-500">
                  {win.drawName} &bull; {win.eventName}
                </p>
              </div>
              <span class="shrink-0 text-xs text-slate-400">
                {formatDateTime(win.createdAt)}
              </span>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  </div>
</div>
