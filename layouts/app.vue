<template>
  <div class="min-h-screen flex flex-col">
    <header class="sticky top-0 z-40 backdrop-blur bg-[#FFFBF3]/85 border-b border-slate-200/70">
      <div class="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <!-- Kiri: ikon user (dropdown menu) + speaker -->
        <div class="flex items-center gap-2">
          <div class="relative" ref="dropdownRef">
            <button @click="menuBuka = !menuBuka" aria-label="Menu pengguna"
              class="w-10 h-10 rounded-full flex items-center justify-center text-lg font-display font-extrabold text-white shadow-md shadow-sky-200 transition active:scale-95"
              :class="guruAuthed ? 'bg-gradient-to-br from-violet-400 to-violet-600' : 'bg-gradient-to-br from-sky-400 to-[#006591]'">
              {{ inisial }}
            </button>
            <!-- Dropdown menu -->
            <Transition name="menu">
              <div v-if="menuBuka"
                class="absolute left-0 top-[calc(100%+10px)] w-60 card !rounded-2xl p-2 z-50 shadow-xl">
                <div class="px-3 py-2.5 border-b border-slate-100 mb-1">
                  <template v-if="isGuru">
                    <p class="font-bold text-sm text-slate-700">👩‍🏫 Mode Guru</p>
                    <p class="text-xs font-semibold text-slate-400">Dashboard pengajar</p>
                  </template>
                  <template v-else>
                    <p class="font-bold text-sm text-slate-700 truncate">👋 {{ namaLengkap || 'Tamu' }}</p>
                    <p v-if="kelas || noAbsen" class="text-xs font-semibold text-slate-400">
                      {{ [kelas ? `🏫 ${kelas}` : '', noAbsen ? `No. ${noAbsen}` : ''].filter(Boolean).join(' • ') }}
                    </p>
                  </template>
                </div>
                <template v-if="isGuru">
                  <NuxtLink to="/guru" class="menu-item" @click="menuBuka = false">📊 Dashboard</NuxtLink>
                  <NuxtLink to="/susun-judul" class="menu-item" @click="menuBuka = false">✏️ Susun Judul</NuxtLink>
                  <button class="menu-item !text-rose-600" @click="keluarGuru">🚪 Keluar</button>
                </template>
                <template v-else>
                  <NuxtLink to="/pilih" class="menu-item" @click="menuBuka = false">🏠 Menu Utama</NuxtLink>
                  <NuxtLink to="/karyaku" class="menu-item" @click="menuBuka = false">📖 Buku Karyaku</NuxtLink>
                  <button v-if="namaLengkap" class="menu-item !text-rose-600" @click="keluarSiswa">🚪 Keluar</button>
                </template>
              </div>
            </Transition>
          </div>
          <SoundToggle />
          <!-- Status koneksi & sinkronisasi -->
          <button @click="sinkronManual" :title="judulStatus"
            class="h-10 px-3 rounded-full flex items-center gap-1.5 text-sm font-display font-extrabold shadow-md transition active:scale-95"
            :class="sedangSinkron ? 'bg-sky-100 text-sky-700 shadow-sky-200'
              : !isOnline ? 'bg-orange-100 text-orange-700 shadow-orange-200'
              : pendingCount > 0 ? 'bg-amber-100 text-amber-700 shadow-amber-200'
              : 'bg-emerald-100 text-emerald-700 shadow-emerald-200'">
            <span v-if="sedangSinkron" class="animate-spin inline-block">🔄</span>
            <span v-else-if="!isOnline">📴</span>
            <span v-else-if="pendingCount > 0">⏳ {{ pendingCount }}</span>
            <span v-else>🟢</span>
          </button>
        </div>

        <!-- Kanan: nama sistem -->
        <NuxtLink :to="beranda" class="flex items-center gap-1.5 shrink-0">
          <span class="text-2xl">📦</span>
          <span class="font-display font-extrabold text-lg text-slate-800 whitespace-nowrap">
            Kreasi <span class="text-primary">Pantun</span>
          </span>
        </NuxtLink>
      </div>
    </header>
    <!-- Banner tawaran install PWA (sembunyi bila sudah terinstall) -->
    <InstallBanner />
    <!-- Banner mode offline -->
    <div v-if="!isOnline" class="bg-orange-100 border-b border-orange-200 px-4 py-2 text-center">
      <p class="text-xs font-bold text-orange-700">
        📴 Mode offline — datamu tersimpan di perangkat dan akan terkirim otomatis saat online.
        <span v-if="pendingCount > 0">({{ pendingCount }} menunggu sinkron)</span>
      </p>
    </div>
    <!-- Halaman modul guru: sidebar Panel Guru di kiri (desktop saja) -->
    <div v-if="diSusunJudul" class="flex-1 w-full max-w-6xl mx-auto flex items-start gap-6 px-4 py-6 md:py-10">
      <aside class="hidden md:flex flex-col w-64 shrink-0 sticky top-20 card !rounded-3xl p-3">
        <p class="px-3 pt-2 pb-1 text-xs font-extrabold uppercase tracking-wide text-slate-400">Panel Guru</p>
        <nav class="space-y-1">
          <NuxtLink to="/guru" class="block px-4 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 transition">📊 Dashboard</NuxtLink>
          <NuxtLink to="/guru?tab=kelas" class="block px-4 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 transition">🏫 Kelas</NuxtLink>
          <NuxtLink to="/guru?tab=siswa" class="block px-4 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 transition">👥 Siswa</NuxtLink>
          <NuxtLink to="/susun-judul" class="block px-4 py-2.5 rounded-xl text-sm font-bold bg-sky-100 text-sky-700 transition">✏️ Susun Judul</NuxtLink>
        </nav>
        <div class="border-t border-slate-100 mt-3 pt-3 px-3 pb-1">
          <p class="text-sm font-bold truncate">{{ bffUser?.nama_lengkap || 'Guru' }}</p>
          <p class="text-xs text-slate-400">@{{ bffUser?.username || '' }}</p>
          <button @click="keluarGuru" class="mt-2 w-full text-left px-1 py-1.5 text-sm font-bold text-rose-600 transition">🚪 Keluar</button>
        </div>
      </aside>
      <main class="flex-1 min-w-0">
        <slot />
      </main>
    </div>
    <main v-else class="flex-1 w-full max-w-5xl mx-auto px-4 py-6 md:py-10">
      <slot />
    </main>
    <footer class="text-center text-xs text-slate-400 font-semibold pb-6 px-4">
      Kreasi Pantun — Jelajahi Ide, Rangkai Kata, Ciptakan Pantunmu! ✨
    </footer>
  </div>
</template>

<script setup lang="ts">
const { namaLengkap, noAbsen, kelas, guruAuthed, logout, logoutGuru } = useSession()
const { user: bffUser, logout: logoutBff } = useAuth()
const route = useRoute()
/** Guru login (akun BFF model A) atau sesi guru lama — untuk menu guru. */
const isGuru = computed(() => bffUser.value?.role === 'guru' || guruAuthed.value)
/** Halaman modul guru (susun-judul) memakai sidebar guru. */
const diSusunJudul = computed(() => route.path.startsWith('/susun-judul'))
const { isOnline, pendingCount, sedangSinkron, sinkronkan } = useSync()

/** Teks tooltip status koneksi. */
const judulStatus = computed(() => {
  if (sedangSinkron.value) return 'Menyinkronkan data...'
  if (!isOnline.value) return 'Offline — klik untuk coba sinkron saat online'
  if (pendingCount.value > 0) return `${pendingCount.value} data menunggu sinkron — klik untuk sinkronkan sekarang`
  return 'Online — semua data tersinkron'
})

/** Sinkron manual saat pill diklik. */
function sinkronManual() {
  if (isOnline.value && !sedangSinkron.value) void sinkronkan()
}

const menuBuka = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

/** Huruf awal nama untuk ikon profil (guru: 👩‍🏫, tanpa nama: 👤). */
const inisial = computed(() => {
  if (isGuru.value) return '👩‍🏫'
  const n = namaLengkap.value.trim()
  return n ? n.charAt(0).toUpperCase() : '👤'
})

/** Tujuan logo: dashboard untuk guru, menu untuk siswa. */
const beranda = computed(() => (isGuru.value ? '/guru' : '/pilih'))

function keluarSiswa() {
  menuBuka.value = false
  logout()
  navigateTo('/')
}

async function keluarGuru() {
  menuBuka.value = false
  if (bffUser.value) await logoutBff()
  else { logoutGuru(); navigateTo('/guru') }
}

/** Tutup dropdown saat klik di luar area atau tekan Escape. */
function onDocClick(e: MouseEvent) {
  if (menuBuka.value && dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    menuBuka.value = false
  }
}
function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') menuBuka.value = false
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeyDown)
})
onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
.menu-enter-active, .menu-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.menu-enter-from, .menu-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
