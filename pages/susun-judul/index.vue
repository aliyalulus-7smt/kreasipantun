<template>
  <!-- Judul halaman -->
  <div class="mb-6">
    <span class="pill bg-lime-100 text-lime-800">👩‍🏫 SUSUN JUDUL</span>
    <h1 class="page-title mt-2">Judul Pembelajaran 📘</h1>
    <p class="page-sub">Buat judul pembelajaran sendiri, isi kontennya, pratinjau sebagai siswa, lalu terbitkan ke kelasmu. Judul yang kamu buat tersimpan di akunmu dan bisa dibuka dari perangkat mana saja.</p>
  </div>

  <p v-if="galat" class="card !rounded-2xl bg-rose-50 text-rose-700 font-bold p-3 mb-4">{{ galat }}</p>

  <!-- Alur terpandu: 5 langkah menyusun judul -->
  <ol class="card !rounded-3xl p-4 mb-6 flex flex-wrap items-center gap-x-2 gap-y-2">
    <li v-for="(s, i) in LANGKAH" :key="s" class="flex items-center gap-2">
      <span class="w-7 h-7 rounded-full bg-lime-100 text-lime-800 text-sm font-extrabold flex items-center justify-center shrink-0">{{ i + 1 }}</span>
      <span class="text-sm font-bold text-slate-700">{{ s }}</span>
      <span v-if="i < LANGKAH.length - 1" class="text-slate-300 font-bold hidden sm:inline" aria-hidden="true">→</span>
    </li>
  </ol>

  <div class="flex flex-wrap gap-3 mb-6">
    <button class="btn-primary" @click="buatBaru">＋ Buat Judul Baru</button>
    <p class="text-sm text-slate-500 font-semibold self-center">atau mulai dari contoh yang sudah terisi di bawah ini.</p>
  </div>

  <!-- Paket Bawaan -->
  <div class="card !rounded-3xl p-5 mb-6 border-2 border-amber-300 bg-amber-50">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-xs font-bold uppercase tracking-wide text-amber-600">📦 Paket contoh — sudah terisi penuh</p>
        <h2 class="text-lg font-extrabold mt-1">{{ bawaan.nama }}</h2>
        <p class="text-sm text-slate-600 max-w-2xl mt-1">{{ bawaan.deskripsi }}</p>
        <p class="text-sm font-semibold text-slate-700 mt-2">{{ bawaan.fenomena.length }} fenomena · 40 tahap · urutan wajib · status terbit</p>
        <p class="text-xs text-slate-500 mt-1">Paket ini tidak bisa diedit langsung — salin dulu, lalu edit salinannya. Salinan berisi data yang sama persis.</p>
      </div>
      <div class="flex flex-col gap-2 w-full sm:w-auto">
        <button class="btn-primary" @click="salin">📋 Salin &amp; Edit</button>
        <NuxtLink :to="`/susun-judul/${bawaan.id}/pratinjau`" class="btn-secondary text-center">👀 Pratinjau sebagai Siswa</NuxtLink>
      </div>
    </div>
  </div>

  <!-- Judul milik guru -->
  <div class="flex flex-wrap items-baseline justify-between gap-2 mb-3">
    <h2 class="text-lg font-extrabold">Judulku ({{ daftar.length }})</h2>
    <p class="text-sm text-slate-500 font-semibold">Klik Edit untuk melanjutkan menyusun.</p>
  </div>
  <div v-if="memuat" class="card p-8 text-center">
    <p class="font-bold text-slate-700">Memuat judulmu…</p>
  </div>
  <div v-else-if="!daftar.length" class="card p-8 text-center">
    <p class="text-4xl mb-2">📝</p>
    <p class="font-bold text-slate-700">Belum ada judul buatanmu.</p>
    <p class="text-sm text-slate-500 mt-1">Salin Paket Bawaan untuk mulai dari contoh terisi, atau buat judul baru dari kosong.</p>
    <div class="flex flex-wrap justify-center gap-2 mt-4">
      <button class="btn-primary" @click="salin">📋 Salin Paket Bawaan</button>
      <button class="btn-secondary" @click="buatBaru">＋ Buat dari Kosong</button>
    </div>
  </div>
  <div v-else class="grid md:grid-cols-2 gap-4">
    <div v-for="j in daftar" :key="j.id" class="card !rounded-3xl p-5 flex flex-col">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="text-3xl">{{ j.cover || '📘' }}</p>
          <h3 class="font-extrabold mt-1">{{ j.nama }}</h3>
          <p class="text-sm text-slate-500 line-clamp-2">{{ j.deskripsi || 'Belum ada deskripsi.' }}</p>
        </div>
        <span class="badge shrink-0" :class="j.status === 'terbit' ? 'bg-emerald-100 text-emerald-700' : j.status === 'arsip' ? 'bg-slate-200 text-slate-600' : 'bg-amber-100 text-amber-700'">{{ j.status === 'terbit' ? 'Terbit' : j.status === 'arsip' ? 'Arsip' : 'Draf' }}</span>
      </div>
      <p class="text-xs text-slate-500 mt-3">{{ j.fenomena.filter(f => !f.arsip).length }} fenomena · {{ totalTahap(j) }} tahap · {{ j.mode === 'wajib' ? 'urutan wajib' : 'urutan bebas' }} · kelas: {{ j.kelas.join(', ') || '—' }}</p>
      <p class="text-sm font-bold mt-2" :class="pra(j).siap ? 'text-emerald-600' : pra(j).jumlah ? 'text-rose-600' : 'text-slate-500'">
        <template v-if="j.status === 'terbit'">✓ Sudah terbit ke kelas.</template>
        <template v-else-if="pra(j).jumlah">⛔ {{ pra(j).jumlah }} kekurangan — buka editor untuk melihat daftarnya.</template>
        <template v-else>✓ Siap diterbitkan.</template>
      </p>
      <div class="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
        <NuxtLink :to="`/susun-judul/${j.id}`" class="btn-primary !px-4">✏️ Edit</NuxtLink>
        <NuxtLink :to="`/susun-judul/${j.id}/pratinjau`" class="btn-secondary !px-4">👀 Pratinjau</NuxtLink>
        <button class="btn-secondary !px-4 !text-rose-600" @click="hapus(j.id, j.nama)">🗑️ Hapus</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { daftarJudul, judulBaru, salinPaketBawaan, hapusJudul, pesanGalat } from '~/composables/useJudulGuru'
import { paketBawaan } from '~/data/paketBawaan'
import { cekPraTerbit } from '~/utils/cekPraTerbit'
import type { JudulGuru } from '~/data/judulGuru'

definePageMeta({ layout: 'app', middleware: 'guru-susun' })

// Alur terpandu yang ditampilkan di atas daftar (hanya label, tanpa logika).
const LANGKAH = ['Buat judul', 'Tambah fenomena', 'Isi tahap', 'Pratinjau', 'Terbitkan']

const bawaan = paketBawaan()
const daftar = ref<JudulGuru[]>([])
const memuat = ref(true)
const galat = ref('')
const router = useRouter()

async function muat() {
  memuat.value = true
  galat.value = ''
  try { daftar.value = await daftarJudul() }
  catch (e) { galat.value = pesanGalat(e) }
  finally { memuat.value = false }
}
/** Jumlah tahap pada fenomena aktif (arsip tidak dihitung). */
function totalTahap(j: JudulGuru) {
  return j.fenomena.filter(f => !f.arsip).reduce((a, f) => a + f.tahap.length, 0)
}
/** Ringkasan cek pra-terbit untuk kartu (memakai cek yang sama dengan editor). */
function pra(j: JudulGuru) {
  const h = cekPraTerbit(j)
  return { siap: h.bisaTerbit, jumlah: h.error.length }
}
async function buatBaru() {
  try {
    const j = await judulBaru()
    router.push(`/susun-judul/${j.id}`)
  } catch (e) { galat.value = pesanGalat(e) }
}
async function salin() {
  try {
    const j = await salinPaketBawaan()
    router.push(`/susun-judul/${j.id}`)
  } catch (e) { galat.value = pesanGalat(e) }
}
async function hapus(id: string, nama: string) {
  if (!confirm(`Hapus judul "${nama}" beserta progres pratinjaunya?`)) return
  try {
    await hapusJudul(id)
    await muat()
  } catch (e) { galat.value = pesanGalat(e) }
}
onMounted(muat)
</script>
