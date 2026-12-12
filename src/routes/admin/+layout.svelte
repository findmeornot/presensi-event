<script lang="ts">
  import { page } from '$app/state';

  let { data, children } = $props();
  let mobileMenuOpen = $state(false);

  const navItems = [
    { href: '/admin', label: 'Dashboard', exact: true },
    { href: '/admin/events', label: 'Manajemen Event', exact: false },
    { href: '/admin/peserta', label: 'Manajemen Peserta', exact: false },
    { href: '/admin/undian', label: 'Undian & Spin Wheel', exact: false }
  ];

  function isActive(href: string, exact: boolean): boolean {
    const pathname = page.url.pathname;
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }
</script>

{#if !data.admin}
  {@render children()}
{:else}
  <div class="min-h-screen bg-slate-50 text-slate-900 lg:flex">
    <!-- Mobile backdrop -->
    {#if mobileMenuOpen}
      <button
        type="button"
        aria-label="Tutup menu"
        onclick={() => (mobileMenuOpen = false)}
        class="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
      ></button>
    {/if}

    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 {mobileMenuOpen
        ? 'translate-x-0'
        : '-translate-x-full'}"
    >
      <div class="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
        <div
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white"
        >
          PD
        </div>
        <div class="min-w-0">
          <p class="truncate text-sm font-bold text-slate-900">Presensi Digital</p>
          <p class="truncate text-xs text-slate-500">Admin Panel</p>
        </div>
      </div>

      <nav class="flex-1 space-y-1 p-4">
        {#each navItems as item (item.href)}
          {@const active = isActive(item.href, item.exact)}
          <a
            href={item.href}
            onclick={() => (mobileMenuOpen = false)}
            class="flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition {active
              ? 'bg-blue-50 text-blue-700'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
          >
            {item.label}
          </a>
        {/each}
      </nav>

      <div class="border-t border-slate-200 p-4">
        <div class="mb-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <p class="truncate text-xs font-semibold text-slate-800">{data.admin.name}</p>
          <p class="truncate text-xs text-slate-500">@{data.admin.username}</p>
        </div>
        <div class="flex items-center gap-2">
          <a
            href="/"
            class="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Halaman Publik
          </a>
          <form method="POST" action="/admin/logout" class="flex-1">
            <button
              type="submit"
              class="w-full rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
            >
              Keluar
            </button>
          </form>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden"
      >
        <div class="flex items-center gap-3">
          <button
            type="button"
            onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
            aria-label="Buka menu navigasi"
            class="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Menu
          </button>
          <span class="text-sm font-bold text-slate-900">Presensi Digital</span>
        </div>
        <span class="text-xs font-medium text-slate-500">{data.admin.name}</span>
      </header>

      <main class="flex-1 p-4 sm:p-6 lg:p-8">
        {@render children()}
      </main>
    </div>
  </div>
{/if}
