<template>
  <div v-if="loading" class="card p-8 text-center">Memuat pratinjau...</div>
  <div v-else-if="!judul" class="card p-8 text-center">
    <p class="font-bold">Judul tidak ditemukan.</p>
    <p v-if="galat" class="text-rose-600 text-sm font-bold mt-2">{{ galat }}</p>
    <NuxtLink to="/susun-judul" class="btn-primary mt-4">← Kembali ke Daftar Judul</NuxtLink>
  </div>

  <div v-else>
    <div class="mb-6">
      <span class="pill bg-violet-100 text-violet-700">👀 COBA SEBAGAI SISWA — PRATINJAU</span>
      <h1 class="page-title mt-2">{{ judul.cover || '📘' }} {{ judul.nama }}</h1>
      <p class="page-sub">{{ judul.deskripsi || '—' }}</p>
      <p class="text-xs text-slate-500 mt-1">Status judul: <b>{{ judul.status }}</b> · mode: {{ judul.mode === 'wajib' ? 'wajib urut (kunci terkunci)' : 'bebas' }} · pratinjau bisa dibuka meski masih draf; progres pratinjau tersimpan di browser ini saja.</p>
      <!-- Progres pratinjau: terlihat sekilas tanpa membuka tiap fenomena -->
      <div class="card !rounded-2xl p-4 mt-4">
        <div class="flex flex-wrap justify-between gap-2 text-sm font-bold text-slate-700">
          <span>Progres pratinjau: {{ tahapSelesai }} dari {{ totalTahap }} tahap selesai</span>
          <span>{{ fenSelesai }} dari {{ fens.length }} fenomena tuntas</span>
        </div>
        <div class="h-2.5 rounded-full bg-slate-100 overflow-hidden mt-2">
          <div class="h-full rounded-full bg-emerald-500 transition-all" :style="{ width: (totalTahap ? Math.round(tahapSelesai / totalTahap * 100) : 0) + '%' }" />
        </div>
      </div>
      <div class="flex flex-wrap gap-2 mt-4">
        <NuxtLink v-if="!judul.bawaan" :to="`/susun-judul/${judul.id}`" class="btn-secondary">← Kembali ke Editor</NuxtLink>
        <NuxtLink to="/susun-judul" class="btn-secondary">← Daftar Judul</NuxtLink>
        <button class="btn-secondary !text-rose-600" @click="reset">↻ Reset Progres Pratinjau</button>
      </div>
    </div>

    <!-- Pilih fenomena -->
    <div class="flex flex-wrap gap-2 mb-4">
      <button v-for="(f, fi) in fens" :key="f.id" class="chip" :class="fenIdx === fi ? '!bg-emerald-500 !text-white' : fenTerkunci(fi) ? '!bg-slate-200 !text-slate-400' : ''" @click="pilihFenomena(fi)">
        {{ fenTerkunci(fi) ? '🔒 ' : '' }}{{ f.ikon }} {{ f.nama }}{{ selesaiFenomena(fi) ? ' ✓' : '' }}
      </button>
    </div>

    <div v-if="fenomena" class="grid lg:grid-cols-[280px_1fr] gap-4 items-start">
      <!-- Daftar tahap -->
      <div class="card !rounded-3xl p-4">
        <h3 class="font-extrabold">{{ fenomena.ikon }} {{ fenomena.nama }}</h3>
        <p class="text-sm text-slate-500">{{ fenomena.deskripsi }}</p>
        <div class="flex flex-col gap-2 mt-3">
          <button v-for="(t, ti) in fenomena.tahap" :key="t.id" class="btn-secondary text-left" :class="tahapIdx === ti ? '!bg-violet-500 !text-white' : ''" :disabled="tahapTerkunci(judul, fenIdx, ti)" @click="tahapIdx = ti">
            {{ tahapTerkunci(judul, fenIdx, ti) ? '🔒 ' : '' }}{{ t.nama }}{{ prog.selesai[`${fenomena.id}:${t.id}`] ? ' ✓' : '' }}
            <span class="block text-xs opacity-70">{{ t.label5E || namaTemplate(t.template) }}</span>
          </button>
        </div>
        <div v-if="!fenomena.tahap.length" class="text-sm text-slate-500 mt-2">Fenomena ini belum punya tahap.</div>
      </div>

      <!-- Player -->
      <div>
        <PemainTahap v-if="tahap" :key="tahap.id" :judul="judul" :fenomena="fenomena" :tahap="tahap" :fenomena-terakhir="fenIdx === fens.length - 1" @selesai="lanjut" @perubahan="muatProg" />
        <div v-if="judulSelesai" class="card !rounded-3xl p-6 text-center mt-4 border-2 border-emerald-300">
          <p class="text-4xl">🎉</p>
          <p class="font-extrabold text-lg">Selamat! Kamu menyelesaikan judul ini.</p>
          <p class="text-sm text-slate-500">Lencana: {{ prog.lencana.length }} · Karya: {{ prog.karya.length }}</p>
        </div>
      </div>
    </div>

    <!-- Galeri pratinjau -->
    <div class="card !rounded-3xl p-5 mt-6">
      <h2 class="font-extrabold">🏅 Galeri Pratinjau (lencana + karya)</h2>
      <div v-if="!prog.lencana.length && !prog.karya.length" class="text-sm text-slate-500 mt-2">Belum ada lencana atau karya di pratinjau ini.</div>
      <div class="flex flex-wrap gap-3 mt-3">
        <div v-for="fid in prog.lencana" :key="fid" class="card !rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 text-center w-48">
          <p class="text-3xl">🏅</p>
          <p class="font-bold text-sm">{{ lencanaFenomena(fid)?.nama || fid }}</p>
          <p class="text-xs text-slate-500">{{ lencanaFenomena(fid)?.pesan }}</p>
        </div>
      </div>
      <div class="mt-3 space-y-2">
        <div v-for="(k, i) in prog.karya" :key="i" class="card !rounded-2xl p-3">
          <p v-for="(b, j) in k.baris" :key="j" class="italic text-sm">{{ b }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ambilJudul, fenomenaAktif, progresJudul, tahapTerkunci, resetProgresJudul, pesanGalat } from '~/composables/useJudulGuru'
import { tplGuru } from '~/data/judulGuru'
import type { JudulGuru } from '~/data/judulGuru'
import type { ProgresJudul } from '~/composables/useJudulGuru'

definePageMeta({ layout: 'app', middleware: 'guru-susun' })

const route = useRoute()
const loading = ref(true)
const galat = ref('')
const judul = ref<JudulGuru | null>(null)
const prog = ref<ProgresJudul>({ selesai: {}, pernahSalah: {}, jawaban: {}, lencana: [], karya: [] })
const fenIdx = ref(0)
const tahapIdx = ref(0)
const judulSelesai = ref(false)

const fens = computed(() => judul.value ? fenomenaAktif(judul.value) : [])
const fenomena = computed(() => fens.value[fenIdx.value] || null)
const tahap = computed(() => fenomena.value?.tahap[tahapIdx.value] || null)
/** Hitungan progres pratinjau untuk bilah di kepala halaman (hanya tampilan). */
const totalTahap = computed(() => fens.value.reduce((a, f) => a + f.tahap.length, 0))
const tahapSelesai = computed(() => fens.value.reduce((a, f) => a + f.tahap.filter(t => prog.value.selesai[`${f.id}:${t.id}`]).length, 0))
const fenSelesai = computed(() => fens.value.filter((_, fi) => selesaiFenomena(fi)).length)

function namaTemplate(id: string) { return tplGuru(id)?.nama || id }
function muatProg() { if (judul.value) prog.value = progresJudul(judul.value.id) }
function selesaiFenomena(fi: number) {
  const f = fens.value[fi]
  return !!f && f.tahap.length > 0 && f.tahap.every(t => prog.value.selesai[`${f.id}:${t.id}`])
}
function fenTerkunci(fi: number) {
  if (!judul.value || judul.value.mode === 'bebas') return false
  for (let i = 0; i < fi; i++) {
    if (!selesaiFenomena(i)) return true
  }
  return false
}
function pilihFenomena(fi: number) {
  if (fenTerkunci(fi)) return
  fenIdx.value = fi
  tahapIdx.value = 0
  judulSelesai.value = false
}
function lencanaFenomena(fid: string) {
  return judul.value?.fenomena.find(f => f.id === fid)?.lencana || null
}
function lanjut() {
  muatProg()
  if (!judul.value || !fenomena.value) return
  // tahap berikutnya di fenomena yang sama (bila tidak terkunci)
  if (tahapIdx.value < fenomena.value.tahap.length - 1 && !tahapTerkunci(judul.value, fenIdx.value, tahapIdx.value + 1)) {
    tahapIdx.value++
    return
  }
  // fenomena berikutnya yang tidak terkunci
  for (let fi = fenIdx.value + 1; fi < fens.value.length; fi++) {
    if (!fenTerkunci(fi)) { fenIdx.value = fi; tahapIdx.value = 0; return }
  }
  judulSelesai.value = true
}
function reset() {
  if (!judul.value) return
  if (!confirm('Reset seluruh progres pratinjau judul ini (selesai, pernah-salah, lencana, karya)?')) return
  resetProgresJudul(judul.value.id)
  muatProg()
  fenIdx.value = 0
  tahapIdx.value = 0
  judulSelesai.value = false
}

onMounted(async () => {
  try {
    judul.value = await ambilJudul(route.params.id as string)
  } catch (e) {
    galat.value = pesanGalat(e)
  }
  muatProg()
  loading.value = false
})
</script>
