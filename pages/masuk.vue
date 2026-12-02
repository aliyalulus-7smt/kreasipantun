<template>
  <div class="relative flex flex-col items-center px-1 py-2">
    <!-- Blob warna lembut di latar (dekoratif, ala referensi Stitch) -->
    <div class="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div class="absolute -top-10 -left-10 w-64 h-64 rounded-full bg-[#FB923C]/15 blur-3xl" />
      <div class="absolute top-1/2 -right-16 w-72 h-72 rounded-full bg-[#8B5CF6]/10 blur-3xl" />
      <div class="absolute -bottom-10 left-1/4 w-60 h-60 rounded-full bg-[#A3E635]/15 blur-2xl" />
    </div>

    <div class="relative z-10 w-full max-w-md flex flex-col pb-8">
      <!-- Logo persis Kotak Kreasi: huruf warna-warni + animasi -->
      <div class="flex flex-col items-center text-center mt-4 mb-6">
        <h1 class="font-fredoka font-bold leading-tight select-none">
          <div class="text-5xl sm:text-6xl kreasi-logo" aria-label="Kreasi">
            <span class="kreasi-letter" style="--i:0;color:#2980B9">K</span>
            <span class="kreasi-letter" style="--i:1;color:#27AE60">R</span>
            <span class="kreasi-letter" style="--i:2;color:#F39C12">E</span>
            <span class="kreasi-letter" style="--i:3;color:#E74C3C">A</span>
            <span class="kreasi-letter" style="--i:4;color:#2980B9">S</span>
            <span class="kreasi-letter" style="--i:5;color:#27AE60">I</span>
          </div>
        </h1>
        <p class="font-body text-xs sm:text-sm text-[#795548]/70 tracking-widest mt-2 mb-1 uppercase">Kembangkan • Rangkai • Eksplorasi • Cipta</p>
        <div class="flex items-center justify-center gap-2 my-3" aria-hidden="true">
          <span class="h-px w-12 bg-[#27AE60]/30 block" />
          <span class="text-[#27AE60] text-lg leaf-divider">🌿</span>
          <span class="h-px w-12 bg-[#27AE60]/30 block" />
        </div>
      </div>

      <!-- Kartu form -->
      <div class="w-full bg-white rounded-2xl shadow-xl p-5 mb-5">
        <!-- Tab tersegmen -->
        <div class="grid grid-cols-2 p-1 bg-con rounded-xl mb-6">
          <button type="button" @click="mode = 'masuk'"
            class="py-2.5 rounded-lg font-display font-bold text-sm transition-all duration-200 flex items-center justify-center gap-1.5"
            :class="mode === 'masuk' ? 'bg-psky text-white shadow-sm' : 'text-muted hover:text-ink'">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">login</span> Masuk
          </button>
          <button type="button" @click="mode = 'daftar'"
            class="py-2.5 rounded-lg font-display font-bold text-sm transition-all duration-200 flex items-center justify-center gap-1.5"
            :class="mode === 'daftar' ? 'bg-psky text-white shadow-sm' : 'text-muted hover:text-ink'">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">person_add</span> Daftar
          </button>
        </div>

        <!-- MASUK -->
        <form v-if="mode === 'masuk'" @submit.prevent="masuk" class="flex flex-col gap-4">
          <div class="flex flex-col gap-1.5">
            <label class="font-bold text-sm text-ink" for="ms-username">Username <span class="text-[#BC0B3B]">*</span></label>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-3.5 text-psky pointer-events-none text-[20px]" aria-hidden="true">sentiment_very_satisfied</span>
              <input id="ms-username" v-model="username" placeholder="username kamu" autocomplete="username"
                class="w-full h-12 pl-11 pr-4 bg-conlow rounded-xl font-semibold text-ink placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition-all" />
            </div>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="font-bold text-sm text-ink" for="ms-password">Password <span class="text-[#BC0B3B]">*</span></label>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-3.5 text-muted pointer-events-none text-[20px]" aria-hidden="true">lock</span>
              <input id="ms-password" v-model="password" :type="tampilSandi ? 'text' : 'password'" placeholder="••••••" autocomplete="current-password"
                class="w-full h-12 pl-11 pr-12 bg-conlow rounded-xl font-semibold text-ink placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition-all" />
              <button type="button" @click="tampilSandi = !tampilSandi" aria-label="Tampilkan atau sembunyikan kata sandi"
                class="absolute right-2.5 p-2 rounded-lg text-muted hover:text-primary transition-colors flex items-center justify-center active:scale-95">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">{{ tampilSandi ? 'visibility_off' : 'visibility' }}</span>
              </button>
            </div>
          </div>
          <p v-if="error" class="text-rose-500 text-sm font-bold">{{ error }}</p>
          <button type="submit" :disabled="loading || !username || !password"
            class="w-full h-14 mt-1 rounded-xl bg-gradient-to-r from-psky to-psky-light text-white font-display font-bold text-base shadow-lg shadow-psky/25 flex items-center justify-center gap-2 transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none">
            {{ loading ? 'Memeriksa...' : 'Masuk 🚀' }}
          </button>
        </form>

        <!-- DAFTAR -->
        <div v-else>
          <div class="grid grid-cols-2 p-1 bg-con rounded-xl mb-5">
            <button type="button" @click="peran = 'siswa'"
              class="py-2 rounded-lg font-display font-bold text-sm transition-all flex items-center justify-center gap-1.5"
              :class="peran === 'siswa' ? 'bg-white text-primary shadow-sm' : 'text-muted hover:text-ink'">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">backpack</span> Siswa
            </button>
            <button type="button" @click="peran = 'guru'"
              class="py-2 rounded-lg font-display font-bold text-sm transition-all flex items-center justify-center gap-1.5"
              :class="peran === 'guru' ? 'bg-white text-primary shadow-sm' : 'text-muted hover:text-ink'">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">cast_for_education</span> Guru
            </button>
          </div>
          <form @submit.prevent="daftar" class="flex flex-col gap-4">
            <div v-if="peran === 'siswa'" class="flex flex-col gap-1.5">
              <div class="flex items-center justify-between">
                <label class="font-bold text-sm text-ink" for="df-kode">Kode Kelas <span class="text-[#BC0B3B]">*</span></label>
                <span class="text-xs font-bold text-[#B45309] bg-[#FB923C]/15 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span class="material-symbols-outlined text-[14px]" aria-hidden="true">group</span> 6 Huruf
                </span>
              </div>
              <div class="relative flex items-center">
                <span class="material-symbols-outlined absolute left-3.5 text-[#FB923C] pointer-events-none text-[20px]" aria-hidden="true">school</span>
                <input id="df-kode" v-model="kode" placeholder="Contoh: A1B2C3" maxlength="6"
                  class="w-full h-12 pl-11 pr-4 bg-conlow rounded-xl font-display font-bold tracking-widest uppercase text-ink placeholder:text-[#BEC8D2] focus:bg-white focus:outline-none focus:shadow-md transition-all" />
              </div>
              <p class="text-[13px] font-medium text-muted flex items-center gap-1 mt-0.5">
                <span class="material-symbols-outlined text-[16px] text-[#34D399]" aria-hidden="true">info</span>
                Masukkan 6 huruf kode dari gurumu di papan tulis
              </p>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="font-bold text-sm text-ink" for="df-nama">Nama Lengkap <span class="text-[#BC0B3B]">*</span></label>
              <div class="relative flex items-center">
                <span class="material-symbols-outlined absolute left-3.5 text-muted pointer-events-none text-[20px]" aria-hidden="true">badge</span>
                <input id="df-nama" v-model="nama" placeholder="Nama lengkap"
                  class="w-full h-12 pl-11 pr-4 bg-conlow rounded-xl font-semibold text-ink placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition-all" />
              </div>
            </div>
            <div v-if="peran === 'siswa'" class="flex flex-col gap-1.5">
              <label class="font-bold text-sm text-ink" for="df-absen">No. Absen</label>
              <div class="relative flex items-center">
                <span class="material-symbols-outlined absolute left-3.5 text-muted pointer-events-none text-[20px]" aria-hidden="true">format_list_numbered</span>
                <input id="df-absen" v-model="noAbsen" placeholder="Nomor absen"
                  class="w-full h-12 pl-11 pr-4 bg-conlow rounded-xl font-semibold text-ink placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition-all" />
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="font-bold text-sm text-ink" for="df-username">Username <span class="text-[#BC0B3B]">*</span></label>
              <div class="relative flex items-center">
                <span class="material-symbols-outlined absolute left-3.5 text-psky pointer-events-none text-[20px]" aria-hidden="true">sentiment_very_satisfied</span>
                <input id="df-username" v-model="username" placeholder="min. 3 karakter" autocomplete="username"
                  class="w-full h-12 pl-11 pr-4 bg-conlow rounded-xl font-semibold text-ink placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition-all" />
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="font-bold text-sm text-ink" for="df-password">Password <span class="text-[#BC0B3B]">*</span></label>
              <div class="relative flex items-center">
                <span class="material-symbols-outlined absolute left-3.5 text-muted pointer-events-none text-[20px]" aria-hidden="true">lock</span>
                <input id="df-password" v-model="password" :type="tampilSandi ? 'text' : 'password'" placeholder="min. 6 karakter" autocomplete="new-password"
                  class="w-full h-12 pl-11 pr-12 bg-conlow rounded-xl font-semibold text-ink placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition-all" />
                <button type="button" @click="tampilSandi = !tampilSandi" aria-label="Tampilkan atau sembunyikan kata sandi"
                  class="absolute right-2.5 p-2 rounded-lg text-muted hover:text-primary transition-colors flex items-center justify-center active:scale-95">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">{{ tampilSandi ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
            </div>
            <p v-if="error" class="text-rose-500 text-sm font-bold">{{ error }}</p>
            <button type="submit" :disabled="loading"
              class="w-full h-14 mt-1 rounded-xl bg-gradient-to-r from-psky to-psky-light text-white font-display font-bold text-base shadow-lg shadow-psky/25 flex items-center justify-center gap-2 transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none">
              {{ loading ? 'Mendaftar...' : 'Daftar ✨' }}
            </button>
          </form>
        </div>
      </div>

      <!-- Kutipan ala Kotak Kreasi -->
      <p class="text-center text-sm font-semibold italic text-slate-500 mb-6">"Satu ide kecil, bisa jadi pantun luar biasa!"</p>

      <!-- Tautan portal guru -->
      <div class="flex justify-center mb-6">
        <button type="button" @click="kePortalGuru"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white shadow-sm text-[13px] font-bold text-ink hover:text-primary transition-colors">
          <span class="material-symbols-outlined text-[18px] text-[#FB923C]" aria-hidden="true">cast_for_education</span>
          <span class="font-semibold">Guru atau Pengajar?</span>
          <span class="text-primary font-bold">Masuk ke Portal Guru →</span>
        </button>
      </div>

      <!-- Pratinjau aturan bermain -->
      <div class="bg-white rounded-2xl p-4 shadow-sm mb-4">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-7 h-7 rounded-lg bg-[#A3E635]/20 flex items-center justify-center text-[#006C49]">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">verified</span>
          </div>
          <h2 class="font-display font-bold text-lg text-ink">Belajar Pantun dengan Menyenangkan</h2>
        </div>
        <p class="text-[13px] font-medium text-muted mb-3 leading-relaxed">
          Selesaikan 5 tahap seru: Kenali Fenomena, Eksplorasi Fenomena, Ekspresikan Pengetahuan, Asah Kreativitas, dan evaluasi karya.
        </p>
      </div>
      <!-- Petunjuk penggunaan, tujuan pembelajaran (Hlm 1 konsep) -->
      <div class="bg-white rounded-2xl p-4 shadow-sm mb-4">
        <h3 class="font-display font-bold text-sm text-ink flex items-center gap-1.5 mb-1.5">
          <span class="material-symbols-outlined text-[16px] text-psky" aria-hidden="true">list_alt</span>
          Petunjuk Penggunaan
        </h3>
        <ol class="text-[13px] font-medium text-muted leading-relaxed list-decimal list-inside space-y-1 mb-3">
          <li>Daftar dengan kode kelas dari gurumu (atau masuk bila sudah punya akun).</li>
          <li>Pilih fenomena, lalu kerjakan 5 tahap secara berurutan: Kenali, Eksplorasi, Ekspresikan, Asah, dan Evaluasi.</li>
          <li>Tulis pantunmu di Asah Kreativitas dan kumpulkan karyamu.</li>
          <li>Lihat lencana dan semua karyamu di Galeri Karya.</li>
        </ol>
        <h3 class="font-display font-bold text-sm text-ink flex items-center gap-1.5 mb-1.5">
          <span class="material-symbols-outlined text-[16px] text-[#8B5CF6]" aria-hidden="true">flag</span>
          Tujuan Pembelajaran
        </h3>
        <ul class="text-[13px] font-medium text-muted leading-relaxed list-disc list-inside space-y-1">
          <li>Peserta didik mampu mengembangkan gagasan dan pesan secara kreatif.</li>
          <li>Peserta didik mampu menerapkan struktur dan kaidah kebahasaan pantun.</li>
          <li>Peserta didik mampu menulis pantun berdasarkan fenomena di lingkungan sekitar.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'app' })

const { user, login, registerGuru, registerSiswa } = useAuth()
const mode = ref<'masuk' | 'daftar'>('masuk')
const peran = ref<'siswa' | 'guru'>('siswa')
const username = ref('')
const password = ref('')
const nama = ref('')
const noAbsen = ref('')
const kode = ref('')
const error = ref('')
const loading = ref(false)
const tampilSandi = ref(false)

/** Tautan portal guru pada referensi = pintu pendaftaran guru aplikasi ini. */
function kePortalGuru() {
  mode.value = 'daftar'
  peran.value = 'guru'
}

// Kalau sudah login, langsung ke fenomena
onMounted(async () => {
  const { me } = useAuth()
  const u = await me()
  if (u) await navigateTo(u.role === 'guru' ? '/guru' : '/beranda', { replace: true })
})

async function masuk() {
  error.value = ''; loading.value = true
  try {
    const u = await login(username.value, password.value)
    await navigateTo(u.role === 'guru' ? '/guru' : '/beranda')
  } catch (e: any) {
    error.value = e?.data?.message || e?.message || 'Gagal masuk.'
  } finally { loading.value = false }
}

async function daftar() {
  error.value = ''; loading.value = true
  try {
    const u = peran.value === 'guru'
      ? await registerGuru(nama.value, username.value, password.value)
      : await registerSiswa({ kode_kelas: kode.value, nama_lengkap: nama.value, no_absen: noAbsen.value, username: username.value, password: password.value })
    await navigateTo(u.role === 'guru' ? '/guru' : '/beranda')
  } catch (e: any) {
    error.value = e?.data?.message || e?.message || 'Gagal mendaftar.'
  } finally { loading.value = false }
}
</script>

<style scoped>
/* Logo KREASI persis Kotak Kreasi: huruf warna-warni, masuk satu-satu
   lalu bergoyang pelan; seluruh logo mengambang; daun berdenyut. */
.font-fredoka { font-family: Fredoka, sans-serif; }
.kreasi-logo { align-items: center; animation: kreasiFloat 4s ease-in-out 3s infinite; display: inline-flex; justify-content: center; }
.kreasi-letter {
  animation: kreasiLetterIn .65s cubic-bezier(.34,1.56,.64,1) forwards, kreasiLetterIdle 3s ease-in-out 3.2s infinite;
  animation-delay: calc(var(--i) * .12s), calc(3.2s + var(--i) * .04s);
  display: inline-block;
  opacity: 0;
  transform: translateY(25px) scale(.7);
}
.leaf-divider { animation: leafPulse 3s ease-in-out infinite; display: inline-block; }
@keyframes kreasiLetterIn {
  0% { opacity: 0; transform: translateY(25px) scale(.7); }
  60% { opacity: 1; transform: translateY(-7px) scale(1.08); }
  80% { transform: translateY(3px) scale(.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes kreasiLetterIdle {
  0%, to { transform: translateY(0) rotate(0); }
  50% { transform: translateY(-3px) rotate(-1deg); }
}
@keyframes kreasiFloat {
  0%, to { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
@keyframes leafPulse {
  0%, to { transform: scale(1) rotate(0); }
  50% { transform: scale(1.12) rotate(-5deg); }
}
@media (prefers-reduced-motion: reduce) {
  .kreasi-letter, .kreasi-logo, .leaf-divider { animation: none !important; }
  .kreasi-letter { opacity: 1; transform: none; }
}
</style>
