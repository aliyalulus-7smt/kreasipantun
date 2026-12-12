<template>
  <div class="min-h-screen flex flex-col">
    <!-- Tawaran install PWA -->
    <InstallBanner />
    <div class="flex-1 flex items-center justify-center px-4 py-10">
    <!-- Shell generik Ruang Guru: layout, judul, penjelasan, dan tombol di sini
         sengaja dibuat netral — BLOK AKSES di bawah adalah formulir login
         akun guru (model A: akun + database). -->
    <div class="card max-w-md w-full p-6 md:p-10 text-center relative overflow-hidden">
      <div class="relative w-[72px] h-[72px] mx-auto mb-4">
        <div class="w-full h-full rounded-3xl bg-con flex items-center justify-center text-primary">
          <span class="material-symbols-outlined text-[40px]" aria-hidden="true">school</span>
        </div>
        <span class="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-white" aria-hidden="true">
          <span class="material-symbols-outlined text-[14px]">check</span>
        </span>
      </div>
      <span class="pill bg-lime-100 text-lime-800">👩‍🏫 RUANG GURU</span>
      <h1 class="font-display text-3xl font-extrabold text-slate-800 mt-2">
        Susun <span class="text-primary">Judul</span>
      </h1>
      <p class="text-slate-500 font-semibold mt-3">
        Buat judul pembelajaran sendiri: susun fenomena, isi tahap dari template,
        pratinjau sebagai siswa, lalu terbitkan ke kelas.
      </p>

      <!-- Apa yang bisa dilakukan di sini -->
      <ul class="text-left mt-5 space-y-2">
        <li class="flex items-start gap-2 text-sm font-semibold text-slate-600">
          <span class="material-symbols-outlined text-[18px] text-lime-700 shrink-0" aria-hidden="true">edit_note</span>
          Susun judul, fenomena, dan tahap sesuai kebutuhan kelasmu.
        </li>
        <li class="flex items-start gap-2 text-sm font-semibold text-slate-600">
          <span class="material-symbols-outlined text-[18px] text-lime-700 shrink-0" aria-hidden="true">visibility</span>
          Coba dulu sebagai siswa sebelum diterbitkan.
        </li>
        <li class="flex items-start gap-2 text-sm font-semibold text-slate-600">
          <span class="material-symbols-outlined text-[18px] text-lime-700 shrink-0" aria-hidden="true">save</span>
          Judulmu tersimpan di akunmu dan bisa dibuka dari perangkat mana saja.
        </li>
      </ul>

      <!-- ============ BLOK AKSES: login akun guru ============ -->
      <div v-if="siswaLogin" class="text-left mt-6 pt-6 border-t border-slate-100">
        <p class="text-sm font-bold text-slate-700">Akun ini adalah akun siswa.</p>
        <p class="text-sm text-slate-500 font-semibold mt-1">Susun Judul hanya untuk akun guru. Keluar dulu, lalu masuk dengan akun guru.</p>
        <button class="btn-secondary w-full mt-4" @click="keluar">🚪 Keluar</button>
      </div>
      <form v-else @submit.prevent="masuk" class="text-left space-y-4 mt-6 pt-6 border-t border-slate-100">
        <div>
          <label class="block font-bold text-slate-700 mb-1.5">Username Guru</label>
          <input v-model="username" type="text" class="w-full h-12 bg-conlow rounded-xl px-4 font-semibold placeholder:text-muted focus:bg-white focus:outline-none focus:shadow-md transition" placeholder="Username akun gurumu" autocomplete="username" />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1.5">Password</label>
          <input v-model="password" type="password" class="w-full h-12 bg-conlow rounded-xl px-4 font-semibold placeholder:text-muted focus:bg-white focus:outline-none focus:shadow-md transition" placeholder="••••••" autocomplete="current-password" />
        </div>
        <p v-if="error" class="text-rose-500 text-sm font-bold">{{ error }}</p>
        <button type="submit" class="btn-primary w-full !mt-6" :disabled="memuat">{{ memuat ? 'Memeriksa…' : 'Masuk 🔑' }}</button>
        <p class="text-sm text-slate-500 font-semibold text-center">
          Belum punya akun guru?
          <NuxtLink to="/masuk" class="font-bold text-primary">Daftar di halaman Masuk →</NuxtLink>
        </p>
      </form>
      <!-- ============ Akhir BLOK AKSES ============ -->

      <NuxtLink to="/" class="inline-flex items-center gap-1 mt-5 text-sm font-display font-bold text-primary">
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">keyboard_backspace</span> Kembali ke halaman siswa
      </NuxtLink>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Gerbang area Susun Judul (model A) — TANPA middleware (publik).
// Bila sudah login sebagai guru → langsung ke daftar judul.
// Gerbang kode tanggal sudah DIHAPUS (diganti login akun guru).
definePageMeta({ layout: false })

const { user, siap, me, login, logout } = useAuth()
const username = ref('')
const password = ref('')
const error = ref('')
const memuat = ref(false)
const siswaLogin = computed(() => user.value?.role === 'siswa')

onMounted(async () => {
  if (!siap.value) await me()
  if (user.value?.role === 'guru') navigateTo('/susun-judul')
})

async function masuk() {
  error.value = ''
  if (!username.value.trim() || !password.value) {
    error.value = 'Isi username dan password.'
    return
  }
  memuat.value = true
  try {
    const u = await login(username.value.trim().toLowerCase(), password.value)
    if (u.role === 'guru') {
      navigateTo('/susun-judul')
    } else {
      error.value = 'Akun ini bukan akun guru. Masuk dengan akun guru, atau daftar dulu.'
    }
  } catch (e: any) {
    error.value = e?.data?.message || e?.message || 'Gagal masuk. Coba lagi.'
  } finally {
    memuat.value = false
  }
}

async function keluar() {
  await logout()
}
</script>
