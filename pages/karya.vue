<template>
  <!-- Lencana Penghargaan (revisi Tahap 2): lencana yang didapat + karya siswa -->
  <section class="kp-card p-5 mb-5">
    <h2 class="font-display font-bold text-lg text-slate-700 flex items-center gap-2">🏅 Lencana Penghargaan</h2>
    <p class="text-slate-500 font-semibold mt-1 text-sm">Lencana didapat bila semua jawaban Eksplorasi suatu fenomena benar tanpa satu pun kesalahan.</p>
    <div v-if="!lencanaDidapat.length" class="text-center py-6">
      <p class="text-4xl mb-2">🪞</p>
      <p class="font-bold text-slate-400 text-sm">Belum ada lencana — selesaikan Eksplorasi tanpa kesalahan untuk mendapatkannya!</p>
    </div>
    <div v-else class="grid sm:grid-cols-2 gap-3 mt-4">
      <article v-for="l in lencanaDidapat" :key="l.fenomenaId" class="rounded-2xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 p-4 text-center">
        <img :src="gambarLencana(l.fenomenaId)" :alt="'Lencana ' + l.nama" class="w-24 mx-auto mb-1" />
        <p class="text-amber-500 font-extrabold tracking-widest text-sm">★ ★ ★ ★ ★</p>
        <p class="font-display font-extrabold text-slate-800">{{ l.nama }}</p>
        <p class="text-xs font-bold text-slate-400">{{ namaFenomena(l.fenomenaId) }}<span v-if="l.waktu"> • {{ formatTgl(new Date(l.waktu).toISOString()) }}</span></p>
        <p class="text-sm font-semibold text-slate-600 mt-2 leading-relaxed">{{ pesanLencana(l.fenomenaId) }}</p>
      </article>
    </div>
  </section>

  <!-- Kepala halaman (struktur referensi Stitch: kartu hero + ubin ikon) -->
  <section class="kp-card p-5 relative overflow-hidden mb-5">
    <div class="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-pfixed/40 blur-xl pointer-events-none" aria-hidden="true" />
    <div class="flex items-start justify-between gap-3 relative">
      <div class="min-w-0">
        <h1 class="kp-section-title !text-2xl flex items-center gap-2">📖 Galeri Karya
          <span class="material-symbols-outlined text-psky text-2xl" aria-hidden="true">draw</span>
        </h1>
        <p class="text-slate-500 font-semibold mt-1 text-sm md:text-base">Kumpulan pantun yang sudah kamu tulis. <b class="text-slate-600">Karya Saya</b> hanya kamu (dan gurumu) yang bisa melihat; <b class="text-slate-600">Karya Teman Sekelas</b> bisa dilihat teman sekelasmu dan guru.</p>
      </div>
      <div class="w-12 h-12 rounded-2xl bg-con flex items-center justify-center text-primary shrink-0">
        <span class="material-symbols-outlined text-3xl" aria-hidden="true">auto_stories</span>
      </div>
    </div>
    <p v-if="!loading && karya.length" class="mt-3 relative">
      <span class="pill bg-con text-onfixvar !px-3 !py-1 text-xs">{{ karya.length }} karya tersimpan</span>
    </p>
  </section>

  <!-- Tab Karya Saya / Karya Teman Sekelas -->
  <div class="flex gap-2 mb-4" role="tablist">
    <button type="button" role="tab" :aria-selected="tab === 'saya'"
      class="flex-1 rounded-2xl px-4 py-2.5 font-display font-extrabold text-sm transition active:scale-[0.98]"
      :class="tab === 'saya' ? 'bg-primary text-white shadow' : 'bg-white text-slate-500 border border-slate-200'"
      @click="tab = 'saya'">📖 Karya Saya</button>
    <button type="button" role="tab" :aria-selected="tab === 'teman'"
      class="flex-1 rounded-2xl px-4 py-2.5 font-display font-extrabold text-sm transition active:scale-[0.98]"
      :class="tab === 'teman' ? 'bg-primary text-white shadow' : 'bg-white text-slate-500 border border-slate-200'"
      @click="bukaTabTeman">👥 Karya Teman Sekelas</button>
  </div>

  <!-- ======== TAB: KARYA SAYA ======== -->
  <template v-if="tab === 'saya'">
    <div v-if="!loading && asahTanpaKarya.length" class="kp-card p-4 mb-4 border-2 !border-amber-300 bg-amber-50/70">
      <p class="font-display font-bold text-amber-700 text-sm">⚠️ Ada karya yang belum masuk galeri</p>
      <p class="text-sm font-semibold text-slate-600 mt-1">Kamu sudah menyelesaikan tahap Asah <b class="text-slate-700">{{ namaFenomena(asahTanpaKarya[0].id) }}</b>, tapi pantunnya belum tersimpan sebagai karya. Buka lagi tahap Asah-nya, lalu tekan Simpan Karya.</p>
      <NuxtLink :to="`/fenomena/${asahTanpaKarya[0].id}/asah`" class="kp-btn-primary !px-4 !py-2 text-sm mt-3">Buka Tahap Asah →</NuxtLink>
    </div>
    <div v-if="loading" class="text-center py-12 text-slate-400 font-bold">Memuat...</div>
    <div v-else-if="!karya.length" class="kp-card text-center py-12 px-4">
      <p class="text-5xl mb-3">📝</p>
      <p class="font-bold text-slate-500">Belum ada karya.</p>
      <NuxtLink to="/fenomena" class="kp-btn-primary mt-4">Mulai Berkreasi →</NuxtLink>
    </div>
    <div v-else class="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
      <KartuKarya v-for="w in karya" :key="w.id" :karya="w" />
    </div>
  </template>

  <!-- ======== TAB: KARYA TEMAN SEKELAS ======== -->
  <template v-else>
    <p class="text-sm font-semibold text-slate-500 mb-3">Pilih fenomena untuk melihat pantun teman sekelasmu. Galeri tiap fenomena terbuka setelah kamu menyelesaikan tahap <b class="text-slate-700">Kenali Fenomena</b> fenomena itu.</p>
    <div v-if="!pernahMuat" class="text-center py-8 text-slate-400 font-bold">Memuat progres...</div>
    <div v-else class="flex flex-wrap gap-2 mb-4">
      <button v-for="f in FENOMENA" :key="f.id" type="button"
        class="rounded-full px-3.5 py-2 text-xs font-extrabold transition active:scale-95 flex items-center gap-1.5"
        :class="fenomenaTeman === f.id
          ? 'bg-primary text-white shadow'
          : kenaliTerbuka(f.id) ? 'bg-white text-slate-600 border border-slate-200' : 'bg-slate-100 text-slate-400 border border-slate-200'"
        @click="pilihFenomenaTeman(f.id)">
        <span v-if="!kenaliTerbuka(f.id)">🔒</span>{{ f.nama }}
      </button>
    </div>

    <template v-if="fenomenaTeman && pernahMuat">
      <!-- Gerbang: Kenali belum selesai -->
      <div v-if="!kenaliTerbuka(fenomenaTeman)" class="kp-card p-6 md:p-8 text-center max-w-2xl mx-auto">
        <div class="w-14 h-14 mx-auto mb-3 rounded-full bg-con flex items-center justify-center text-slate-400">
          <span class="material-symbols-outlined text-[28px]">lock</span>
        </div>
        <p class="font-display font-extrabold text-lg text-slate-700">Galeri ini masih terkunci</p>
        <p class="text-sm font-semibold text-slate-500 mt-1.5 leading-relaxed">
          Selesaikan dulu tahap <span class="text-slate-700 font-bold">Kenali Fenomena</span> pada fenomena
          <span class="text-slate-700 font-bold">{{ namaFenomena(fenomenaTeman) }}</span>, baru karya teman sekelasmu bisa dilihat.
        </p>
        <NuxtLink :to="`/fenomena/${fenomenaTeman}/kenali`" class="kp-btn-primary !px-5 !py-2.5 text-sm mt-4">Buka Tahap Kenali →</NuxtLink>
      </div>

      <!-- Galeri terbuka -->
      <template v-else>
        <div v-if="memuatTeman" class="text-center py-12 text-slate-400 font-bold">Memuat karya teman...</div>
        <div v-else-if="!karyaTeman.length" class="kp-card text-center py-12 px-4">
          <p class="text-5xl mb-3">👥</p>
          <p class="font-bold text-slate-500">Belum ada karya teman untuk fenomena ini.</p>
        </div>
        <div v-else class="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          <KartuKarya v-for="w in karyaTeman" :key="w.id" :karya="w" tampil-penulis />
        </div>
      </template>
    </template>
  </template>
</template>

<script setup lang="ts">
import { FENOMENA } from '~/data/fenomena'
import { cariLencana } from '~/data/lencana'
import KartuKarya from '~/components/KartuKarya.vue'

definePageMeta({ layout: 'siswa', middleware: 'auth-bff' })

const karya = ref<any[]>([])
const loading = ref(true)

// Lencana Penghargaan (revisi Tahap 2): dari penyimpanan perangkat, digabung
// dengan fallback server (stage_progress ekspresikan) — dedup per fenomenaId.
// Entri dari server tidak punya tanggal raih, jadi waktu = 0 (tanggal
// disembunyikan di template). Jalur localStorage tetap diutamakan.
// (Nama muatLencanaServer: `muat` sudah dipakai useProgresSiswa di bawah.)
const { daftar } = useLencana()
const { serverFenomena, muat: muatLencanaServer } = useLencanaServer()
const lencanaDidapat = computed(() => {
  const lokal = daftar()
  const ada = new Set(lokal.map(l => l.fenomenaId))
  const dariServer = (serverFenomena.value || [])
    .filter(id => !ada.has(id) && cariLencana(id))
    .map(id => ({ fenomenaId: id, nama: cariLencana(id)!.nama, waktu: 0 }))
  return [...lokal, ...dariServer]
})
function pesanLencana(id: string) { return cariLencana(id)?.pesan || '' }
function gambarLencana(id: string) { return cariLencana(id)?.gambar || '' }

// Gerbang galeri teman = Kenali fenomena itu BENAR-BENAR selesai (progres
// server di `selesai`), BUKAN tahapTerbuka — helper itu mengembalikan true
// untuk semua tahap bila mode demo aktif, sehingga gerbang tidak pernah
// terkunci di preview.
const { pernahMuat, muat, selesai } = useProgresSiswa()
const kenaliTerbuka = (fid: string) => !!selesai.value[`${fid}:kenali`]

const tab = ref<'saya' | 'teman'>('saya')

// Petunjuk perbaikan (2 Des 2026): tahap Asah sudah tuntas tapi karyanya
// belum masuk galeri (dulu POST works bisa gagal diam-diam) — arahkan
// siswa kembali ke Asah untuk simpan ulang.
const asahTanpaKarya = computed(() => FENOMENA.filter(f => selesai.value[`${f.id}:asah`] && !karya.value.some(w => w.phenomenon_id === f.id)))
const fenomenaTeman = ref('')
const karyaTeman = ref<any[]>([])
const memuatTeman = ref(false)
const cacheTeman = new Map<string, any[]>()

function bukaTabTeman() {
  tab.value = 'teman'
  if (!fenomenaTeman.value) {
    // Buka fenomena pertama yang gerbangnya sudah terbuka (bila ada).
    const terbuka = FENOMENA.find(f => kenaliTerbuka(f.id))
    if (terbuka) pilihFenomenaTeman(terbuka.id)
  }
}

async function pilihFenomenaTeman(fid: string) {
  fenomenaTeman.value = fid
  if (!kenaliTerbuka(fid)) { karyaTeman.value = []; return }
  if (cacheTeman.has(fid)) { karyaTeman.value = cacheTeman.get(fid)!; return }
  memuatTeman.value = true
  try {
    const r = await $fetch<{ data: { items: any[] } }>(
      `/api/v1/works?scope=kelas&phenomenon_id=${encodeURIComponent(fid)}&limit=100`)
    // Galeri teman hanya menampilkan karya TEMAN — karya sendiri sudah
    // ada di tab "Karya Saya" (API mengembalikannya juga, ditandai
    // milik_saya; tanpa filter ini kartu sendiri muncul di tab teman).
    const items = (r.data.items || []).filter(w => !w.milik_saya)
    cacheTeman.set(fid, items)
    karyaTeman.value = items
  } catch {
    karyaTeman.value = []
  } finally {
    memuatTeman.value = false
  }
}

onMounted(async () => {
  void muat()
  muatLencanaServer()
  try {
    const r = await $fetch<{ data: { items: any[] } }>('/api/v1/works?limit=100')
    karya.value = r.data.items || []
  } catch {} finally { loading.value = false }
})

function namaFenomena(id: string) { return FENOMENA.find(f => f.id === id)?.nama || id }
function formatTgl(s: string) {
  try { return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) } catch { return '' }
}
</script>
