<template>
  <div class="mb-8">
    <span class="pill bg-sky-100 text-sky-700">👩‍🏫 SUSUN JUDUL</span>
    <h1 class="page-title mt-2">Judul Pembelajaran 📘</h1>
    <p class="page-sub">Buat judul pembelajaran sendiri: susun fenomena, pilih template tahap, isi kontennya, lalu terbitkan ke kelasmu. Data tersimpan di browser ini (pratinjau lokal).</p>
  </div>

  <div class="flex flex-wrap gap-3 mb-6">
    <button class="btn-primary" @click="buatBaru">＋ Buat Judul Baru</button>
    <NuxtLink to="/guru/dashboard" class="btn-secondary">← Dashboard Guru</NuxtLink>
  </div>

  <!-- Paket Bawaan -->
  <div class="card !rounded-3xl p-5 mb-6 border-2 border-amber-300 bg-amber-50">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p class="text-xs font-bold uppercase tracking-wide text-amber-600">📦 Paket Bawaan (v2 + Revisi)</p>
        <h2 class="text-lg font-extrabold">{{ bawaan.nama }}</h2>
        <p class="text-sm text-slate-600 max-w-2xl">{{ bawaan.deskripsi }}</p>
        <p class="text-sm mt-2">{{ bawaan.fenomena.length }} fenomena × 5 tahap · mode urutan wajib · status terbit</p>
        <p class="text-xs text-slate-500 mt-1">Paket Bawaan tidak bisa diedit langsung — salin dulu, lalu edit salinannya.</p>
      </div>
      <div class="flex flex-col gap-2">
        <button class="btn-primary" @click="salin">📋 Salin & Edit</button>
        <NuxtLink :to="`/guru/judul/${bawaan.id}/pratinjau`" class="btn-secondary text-center">👀 Pratinjau sebagai Siswa</NuxtLink>
      </div>
    </div>
  </div>

  <!-- Judul milik guru -->
  <h2 class="text-lg font-extrabold mb-3">Judulku ({{ daftar.length }})</h2>
  <div v-if="!daftar.length" class="card p-8 text-center">
    <p class="text-slate-500">Belum ada judul buatanmu. Salin Paket Bawaan atau buat judul baru dari kosong.</p>
  </div>
  <div v-else class="grid md:grid-cols-2 gap-4">
    <div v-for="j in daftar" :key="j.id" class="card !rounded-3xl p-5">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-3xl">{{ j.cover || '📘' }}</p>
          <h3 class="font-extrabold">{{ j.nama }}</h3>
          <p class="text-sm text-slate-500 line-clamp-2">{{ j.deskripsi || '—' }}</p>
        </div>
        <span class="badge" :class="j.status === 'terbit' ? 'bg-emerald-100 text-emerald-700' : j.status === 'arsip' ? 'bg-slate-200 text-slate-600' : 'bg-amber-100 text-amber-700'">{{ j.status }}</span>
      </div>
      <p class="text-xs text-slate-500 mt-3">{{ j.fenomena.filter(f => !f.arsip).length }} fenomena · mode {{ j.mode === 'wajib' ? 'wajib urut' : 'bebas' }} · kelas: {{ j.kelas.join(', ') || '—' }}</p>
      <div class="flex flex-wrap gap-2 mt-3">
        <NuxtLink :to="`/guru/judul/${j.id}`" class="btn-primary !px-4">✏️ Edit</NuxtLink>
        <NuxtLink :to="`/guru/judul/${j.id}/pratinjau`" class="btn-secondary !px-4">👀 Pratinjau</NuxtLink>
        <button class="btn-secondary !px-4 !text-rose-600" @click="hapus(j.id, j.nama)">🗑️ Hapus</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { daftarJudul, judulBaru, salinPaketBawaan, hapusJudul } from '~/composables/useJudulGuru'
import { paketBawaan } from '~/data/paketBawaan'

definePageMeta({ layout: 'app', middleware: 'guru-auth' })

const bawaan = paketBawaan()
const daftar = ref(daftarJudul())
const router = useRouter()

function muat() { daftar.value = daftarJudul() }
function buatBaru() {
  const j = judulBaru()
  router.push(`/guru/judul/${j.id}`)
}
function salin() {
  const j = salinPaketBawaan()
  router.push(`/guru/judul/${j.id}`)
}
function hapus(id: string, nama: string) {
  if (!confirm(`Hapus judul "${nama}" beserta progres pratinjaunya?`)) return
  hapusJudul(id)
  muat()
}
onMounted(muat)
</script>
