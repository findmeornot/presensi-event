<script lang="ts">
  import { enhance } from '$app/forms';
  import { formatDateTime, formatEventDate } from '../../../lib/utils/format';

  let { data, form } = $props();
  let submitting = $state(false);
  let headerLoadFailed = $state(false);
  let dismissedSuccess = $state(false);

  const showSuccessModal = $derived(
    Boolean(form && 'success' in form && form.success && !dismissedSuccess)
  );

  const fieldValues = $derived(
    (form && 'values' in form && form.values
      ? form.values
      : {}) as Partial<Record<'fullName' | 'institution' | 'phone', string>>
  );

  const fieldErrors = $derived(
    (form && 'fieldErrors' in form && form.fieldErrors
      ? form.fieldErrors
      : {}) as Partial<Record<'fullName' | 'institution' | 'phone', string>>
  );
</script>

<svelte:head>
  <title>Presensi — {data.event.name} | Presensi Digital</title>
</svelte:head>

<div class="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50 to-blue-50/50 px-4 py-6 text-slate-900 sm:py-10">
  <!-- Subtle ambient top glow -->
  <div
    aria-hidden="true"
    class="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-blue-200/40 blur-3xl"
  ></div>

  <div class="relative mx-auto max-w-xl">
    <!-- Top bar -->
    <div class="mb-5 flex items-center justify-between gap-3">
      <a
        href="/"
        class="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs backdrop-blur-sm transition hover:border-blue-300 hover:bg-white hover:text-blue-700"
      >
        <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fill-rule="evenodd"
            d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
            clip-rule="evenodd"
          />
        </svg>
        Daftar Kegiatan
      </a>

      <div class="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 backdrop-blur-sm">
        <span class="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-blue-600 to-indigo-700 text-[10px] font-bold text-white">
          PD
        </span>
        <span class="text-xs font-bold tracking-tight text-slate-700">
          Presensi Digital
        </span>
      </div>
    </div>

    <!-- Main Card -->
    <div class="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/5">
      {#if !headerLoadFailed}
        <div class="w-full overflow-hidden border-b border-slate-100 bg-white">
          <img
            src="/header-mkks.png"
            alt="Header {data.event.name}"
            onerror={() => (headerLoadFailed = true)}
            class="block h-auto w-full object-cover"
          />
        </div>
      {/if}

      <!-- Event Info (Clean White) -->
      <div class="border-b border-slate-100 bg-white px-6 py-6 sm:px-8">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold {data.event.isActive
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
              : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80'}"
          >
            <span
              class="h-1.5 w-1.5 rounded-full {data.event.isActive ? 'bg-emerald-500' : 'bg-rose-500'}"
            ></span>
            {data.event.isActive ? 'Presensi Dibuka' : 'Presensi Ditutup'}
          </span>
        </div>

        <h1 class="mt-3.5 text-xl font-extrabold tracking-tight leading-snug text-slate-900 sm:text-2xl">
          {data.event.name}
        </h1>

        <div class="mt-3.5 flex flex-wrap gap-2.5 text-xs text-slate-600">
          <div class="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 ring-1 ring-slate-200/70">
            <svg class="h-3.5 w-3.5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span class="font-medium text-slate-700">{formatEventDate(data.event.eventDate)}</span>
          </div>

          {#if data.event.location}
            <div class="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 ring-1 ring-slate-200/70">
              <svg class="h-3.5 w-3.5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span class="font-medium text-slate-700">{data.event.location}</span>
            </div>
          {/if}
        </div>

        {#if data.event.description}
          <p class="mt-3.5 text-sm leading-relaxed text-slate-500">
            {data.event.description}
          </p>
        {/if}
      </div>

      <!-- Form Section -->
      <div class="bg-white px-6 py-6 sm:px-8 sm:py-7">
        {#if !data.event.isActive}
          <div class="rounded-2xl border border-amber-200 bg-amber-50/80 p-6 text-center">
            <div class="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <h2 class="mt-3 text-base font-bold text-amber-900">
              Pendaftaran Ditutup
            </h2>
            <p class="mt-1 text-sm text-amber-800/90">
              Presensi untuk kegiatan ini sedang tidak aktif. Silakan hubungi panitia jika
              Anda memerlukan bantuan.
            </p>
          </div>
        {:else}
          <div class="mb-5">
            <h2 class="text-base font-bold text-slate-900">Formulir Kehadiran</h2>
            <p class="mt-0.5 text-xs text-slate-500">
              Lengkapi data berikut dengan benar untuk mencatat kehadiran Anda.
            </p>
          </div>

          <form
            method="POST"
            action="?/register"
            use:enhance={() => {
              submitting = true;
              dismissedSuccess = false;
              return async ({ update }) => {
                await update();
                submitting = false;
              };
            }}
            class="space-y-4"
          >
            {#if form && 'error' in form && form.error}
              <div
                role="alert"
                class="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <svg class="mt-0.5 h-4 w-4 shrink-0 text-rose-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fill-rule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span>{form.error}</span>
              </div>
            {/if}

            <div>
              <label for="fullName" class="block text-sm font-semibold text-slate-700">
                Nama Lengkap <span class="text-rose-500">*</span>
              </label>
              <div class="relative mt-1.5">
                <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  autocomplete="name"
                  placeholder="Masukkan nama lengkap Anda"
                  value={fieldValues.fullName ?? ''}
                  class="block w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pr-3.5 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10 focus:outline-none"
                />
              </div>
              {#if fieldErrors.fullName}
                <p class="mt-1.5 text-xs font-medium text-rose-600">{fieldErrors.fullName}</p>
              {/if}
            </div>

            <div>
              <label for="institution" class="block text-sm font-semibold text-slate-700">
                Asal Instansi <span class="text-rose-500">*</span>
              </label>
              <div class="relative mt-1.5">
                <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <input
                  id="institution"
                  name="institution"
                  type="text"
                  required
                  autocomplete="organization"
                  placeholder="Contoh: SMA N 1 / Nama Instansi"
                  value={fieldValues.institution ?? ''}
                  class="block w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pr-3.5 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10 focus:outline-none"
                />
              </div>
              {#if fieldErrors.institution}
                <p class="mt-1.5 text-xs font-medium text-rose-600">{fieldErrors.institution}</p>
              {/if}
            </div>

            <div>
              <label for="phone" class="block text-sm font-semibold text-slate-700">
                Nomor HP / WhatsApp <span class="text-rose-500">*</span>
              </label>
              <div class="relative mt-1.5">
                <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  inputmode="tel"
                  autocomplete="tel"
                  pattern={'(\\+?628|08)[0-9\\s\\-().]{7,}'}
                  title="Nomor HP wajib diawali dengan 08 atau 628"
                  placeholder="08xxxxxxxxxx / 628xxxxxxxxxx"
                  value={fieldValues.phone ?? ''}
                  class="block w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pr-3.5 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10 focus:outline-none"
                />
              </div>
              <p class="mt-1.5 text-xs text-slate-500">
                Wajib diawali 08 atau 628. Satu nomor HP hanya dapat mendaftar satu kali pada event ini.
              </p>
              {#if fieldErrors.phone}
                <p class="mt-1.5 text-xs font-medium text-rose-600">{fieldErrors.phone}</p>
              {/if}
            </div>

            <button
              type="submit"
              disabled={submitting}
              class="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-700/20 transition hover:from-blue-800 hover:to-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {#if submitting}
                <span
                  class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                ></span>
                Menyimpan Presensi...
              {:else}
                Kirim Presensi
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fill-rule="evenodd"
                    d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                    clip-rule="evenodd"
                  />
                </svg>
              {/if}
            </button>
          </form>
        {/if}
      </div>
    </div>

    <p class="mt-6 text-center text-xs text-slate-400">
      Data Anda aman dan hanya digunakan untuk keperluan presensi &amp; undian kegiatan ini.
    </p>
  </div>
</div>

{#if showSuccessModal && form && 'registeredName' in form}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="presensi-success-title"
  >
    <div class="w-full max-w-sm overflow-hidden rounded-3xl bg-white p-6 text-center shadow-2xl sm:p-7">
      <div
        class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-600/25"
      >
        <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 id="presensi-success-title" class="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
        Presensi Berhasil!
      </h2>
      <p class="mt-1.5 text-sm text-slate-600">
        Terima kasih, <span class="font-semibold text-slate-900">{form.registeredName}</span>.
        Kehadiran Anda telah tercatat.
      </p>

      <div class="mt-5 divide-y divide-slate-200/70 rounded-2xl bg-slate-50 px-4 py-1 text-left text-xs">
        <div class="flex items-center justify-between gap-3 py-2.5">
          <span class="text-slate-500">Instansi</span>
          <span class="text-right font-semibold text-slate-800">{form.registeredInstitution}</span>
        </div>
        <div class="flex items-center justify-between gap-3 py-2.5">
          <span class="text-slate-500">Nomor HP</span>
          <span class="font-mono font-semibold text-slate-800">{form.registeredPhone}</span>
        </div>
        <div class="flex items-center justify-between gap-3 py-2.5">
          <span class="text-slate-500">Waktu Daftar</span>
          <span class="text-right font-semibold text-slate-800">
            {formatDateTime(String(form.registeredAt))}
          </span>
        </div>
      </div>

      <button
        type="button"
        onclick={() => (dismissedSuccess = true)}
        class="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-700/20 transition hover:from-blue-800 hover:to-indigo-800"
      >
        OK
      </button>
    </div>
  </div>
{/if}
