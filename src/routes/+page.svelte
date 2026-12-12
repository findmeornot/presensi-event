<script lang="ts">
  import { formatEventDate } from '../lib/utils/format';

  let { data } = $props();
</script>

<svelte:head>
  <title>Presensi Digital — Sistem Presensi & Undian Digital</title>
</svelte:head>

<div class="min-h-screen bg-slate-50 text-slate-900">
  <header class="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
    <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
      <div class="flex items-center gap-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-sm font-bold text-white shadow-sm shadow-blue-700/25"
        >
          PD
        </div>
        <div>
          <span class="block text-base font-bold tracking-tight text-slate-900">
            Presensi Digital
          </span>
          <span class="block text-xs text-slate-500">
            Sistem Presensi & Undian Digital
          </span>
        </div>
      </div>
    </div>
  </header>

  <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
    <!-- Hero Section -->
    <section
      class="relative mb-10 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-900 to-blue-700 p-7 text-white shadow-xl shadow-blue-950/15 sm:p-10 lg:p-12"
    >
      <!-- Decorative glows & subtle grid -->
      <div
        aria-hidden="true"
        class="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-400/25 blur-3xl"
      ></div>
      <div
        aria-hidden="true"
        class="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-indigo-400/25 blur-3xl"
      ></div>
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 opacity-[0.07]"
        style="background-image: radial-gradient(#ffffff 1px, transparent 1px); background-size: 24px 24px;"
      ></div>

      <div class="relative grid items-center gap-8 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur-sm"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            Multi-Event Attendance &amp; Spin Wheel
          </span>

          <h1 class="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            Selamat Datang di
            <span class="bg-gradient-to-r from-sky-200 via-white to-blue-200 bg-clip-text text-transparent">
              Presensi Digital
            </span>
          </h1>

          <p class="mt-4 max-w-xl text-sm leading-relaxed text-blue-100/90 sm:text-base">
            Pilih kegiatan yang sedang berlangsung di bawah ini untuk mengisi daftar hadir
            peserta secara cepat, praktis, dan langsung terhubung ke sistem undian digital.
          </p>

          {#if data.activeEvents.length > 0}
            <div class="mt-7">
              <a
                href="#kegiatan-aktif"
                class="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-900 shadow-lg shadow-slate-950/15 transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Lihat Kegiatan Aktif
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fill-rule="evenodd"
                    d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z"
                    clip-rule="evenodd"
                  />
                </svg>
              </a>
            </div>
          {/if}
        </div>

        <div class="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
          <div class="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/20 text-sky-200">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-white">Cepat &amp; Tanpa Akun</p>
              <p class="mt-0.5 text-xs text-blue-100/80">Cukup isi nama, instansi, dan nomor HP dari perangkat Anda.</p>
            </div>
          </div>

          <div class="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-white">Data Terverifikasi</p>
              <p class="mt-0.5 text-xs text-blue-100/80">Satu nomor HP hanya tercatat satu kali pada setiap kegiatan.</p>
            </div>
          </div>

          <div class="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-200">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
              </svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-white">Otomatis Masuk Undian</p>
              <p class="mt-0.5 text-xs text-blue-100/80">Peserta yang hadir langsung terdaftar pada sesi undian event.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="kegiatan-aktif">
      <div class="mb-5 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <h2 class="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">Kegiatan Aktif</h2>
          <span class="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
            {data.activeEvents.length}
          </span>
        </div>
        <span class="hidden text-xs text-slate-500 sm:inline">
          Pilih event untuk mengisi presensi
        </span>
      </div>

      {#if data.activeEvents.length === 0}
        <div
          class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs"
        >
          <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p class="mt-4 text-base font-semibold text-slate-800">
            Belum ada kegiatan aktif saat ini
          </p>
          <p class="mt-1 text-sm text-slate-500">
            Silakan hubungi panitia kegiatan untuk informasi lebih lanjut.
          </p>
        </div>
      {:else}
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {#each data.activeEvents as item (item.id)}
            <article
              class="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-900/5"
            >
              <div class="h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600"></div>
              <div class="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div class="flex items-center gap-2">
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80"
                    >
                      <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                      Aktif
                    </span>
                  </div>

                  <h3 class="mt-3.5 text-lg font-bold leading-snug text-slate-900 group-hover:text-blue-700 transition">
                    {item.name}
                  </h3>

                  {#if item.description}
                    <p class="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  {/if}

                  <dl class="mt-4 space-y-2 text-xs text-slate-600">
                    <div class="flex items-center gap-2">
                      <svg class="h-4 w-4 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <dd class="font-medium text-slate-700">{formatEventDate(item.eventDate)}</dd>
                    </div>
                    {#if item.location}
                      <div class="flex items-center gap-2">
                        <svg class="h-4 w-4 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <dd>{item.location}</dd>
                      </div>
                    {/if}
                  </dl>
                </div>

                <div class="mt-6 border-t border-slate-100 pt-4">
                  <a
                    href="/presensi/{item.slug}"
                    class="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 transition hover:bg-blue-800"
                  >
                    Isi Presensi
                    <svg class="h-4 w-4 transition group-hover:translate-x-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path
                        fill-rule="evenodd"
                        d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            </article>
          {/each}
        </div>
      {/if}
    </section>
  </main>
</div>
