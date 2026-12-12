<!-- Ekspresikan revisi: gerbang bercabang dari hasil Eksplorasi.
     - Pernah salah di Eksplorasi → Ruang Refleksi: latihan rumpang
       6 soal/7 isian tentang satu pantun + suplemen.
     - Tanpa pernah salah sama sekali → Ruang Apresiasi: lencana + suplemen.
     Kunci jawaban rumpang disembunyikan sampai siswa menekan Periksa.
     Tanpa penanda (progres lama pra-revisi) → default Ruang Refleksi. -->
<template>
  <div class="space-y-5">
    <div class="card !rounded-2xl p-5 text-center" :class="ruang === 'apresiasi' ? 'bg-amber-50/70 border !border-amber-200' : 'bg-lime-50/70 border !border-lime-200'">
      <img v-if="ruang === 'apresiasi' && lencana" :src="lencana.gambar" :alt="'Lencana ' + lencana.nama" class="w-14 mx-auto mb-2" />
      <p v-else class="text-3xl mb-2">🪞</p>
      <p class="font-display font-extrabold text-lg text-slate-800">
        {{ ruang === 'apresiasi' ? 'Kamu masuk Ruang Apresiasi!' : 'Kamu masuk Ruang Refleksi' }}
      </p>
      <p class="text-sm font-semibold text-slate-500 mt-1 leading-relaxed">
        {{ ruang === 'apresiasi'
          ? 'Semua jawabanmu di Eksplorasi benar tanpa satu pun kesalahan. Hebat! Ini lencanamu.'
          : 'Ada jawabanmu di Eksplorasi yang belum tepat. Tidak apa-apa — di sini kamu berlatih lagi sampai paham, lalu lanjut.' }}
      </p>
    </div>

    <!-- ── RUANG APRESIASI ── -->
    <div v-if="ruang === 'apresiasi' && lencana" class="card !rounded-2xl p-5 md:p-6 text-center border-2 !border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50">
      <img :src="lencana.gambar" :alt="'Lencana ' + lencana.nama" class="w-36 mx-auto mb-2" />
      <p class="text-amber-500 font-extrabold tracking-widest">★ ★ ★ ★ ★</p>
      <p class="font-display font-extrabold text-xl text-slate-800 mt-1">Lencana: {{ lencana.nama }}</p>
      <p class="text-sm font-semibold text-slate-600 mt-2 leading-relaxed">{{ lencana.pesan }}</p>
      <p class="text-xs font-bold text-amber-600 mt-3">Lencana ini tersimpan di Galeri Karya dan Rapor kamu.</p>
    </div>

    <!-- ── RUANG REFLEKSI ── -->
    <template v-if="ruang === 'refleksi' && refleksi">
      <div class="card !rounded-2xl p-5">
        <p class="font-display font-bold text-slate-700 mb-3">Bacalah pantun berikut, lalu lengkapi pernyataan rumpang di bawahnya!</p>
        <div class="bg-amber-50 rounded-xl p-4 space-y-1">
          <p v-for="(b, i) in refleksi.pantun" :key="i" class="font-display font-semibold text-slate-700">{{ b }}</p>
        </div>
      </div>
      <div class="card !rounded-2xl p-5 space-y-3">
        <p class="font-display font-bold text-slate-700">Lengkapilah pernyataan berikut!</p>
        <div v-for="(s, i) in soalRefleksi" :key="i" class="flex flex-col sm:flex-row sm:items-center gap-2">
          <p class="flex-1 text-sm font-semibold text-slate-600">{{ s.label }}</p>
          <input v-model="jawaban[i]" :disabled="tersimpan" class="sm:w-44 bg-conlow rounded-xl px-4 py-2.5 font-semibold text-ink placeholder:text-muted focus:bg-white focus:outline-none focus:shadow-md transition disabled:bg-slate-100" :placeholder="`Isian ${i + 1}`" />
          <span v-if="diPeriksa" class="text-sm font-bold w-24" :class="benarIsian(i) ? 'text-emerald-600' : 'text-rose-500'">
            {{ benarIsian(i) ? '✓ Benar' : `✗ Kunci: ${s.kunciTampil}` }}
          </span>
        </div>
        <button v-if="!tersimpan" class="btn-primary w-full" :disabled="!semuaTerisi" @click="periksa">🔍 Periksa Jawaban</button>
        <p v-if="diPeriksa && !semuaBenar" class="text-center font-bold text-sm text-amber-600">Masih ada yang belum tepat — perbaiki isian yang ditandai merah, lalu periksa lagi.</p>
        <p v-if="semuaBenar" class="text-center font-bold text-sm text-emerald-600">🎉 Semua benar! Kamu sudah memahami pantun ini.</p>
      </div>
    </template>

    <SuplemenCard />

    <button v-if="tersimpan" class="btn-soft w-full" @click="tersimpan = false">✏️ Ubah Jawaban</button>
    <button v-if="bisaSimpan" class="btn-primary w-full" @click="simpan">💾 Simpan Jawaban</button>
    <p v-if="tersimpan" class="text-center text-emerald-600 font-bold text-sm">✓ Tersimpan</p>
  </div>
</template>

<script setup lang="ts">
import { cariRevisi } from '~/data/revisi'
import { cariLencana } from '~/data/lencana'

const props = defineProps<{ fenomenaId: string; dataTersimpan?: Record<string, any> | null }>()
const emit = defineEmits(['selesai'])
const { antrekan } = useOutbox()
const { pernahSalah } = usePernahSalah()
const { beri } = useLencana()

const revisi = computed(() => cariRevisi(props.fenomenaId))
const refleksi = computed(() => revisi.value?.refleksi)
const lencana = computed(() => cariLencana(props.fenomenaId))

// Penentuan ruang: payload tersimpan > penanda pernah-salah > default refleksi.
const ruang = ref<'refleksi' | 'apresiasi'>('refleksi')
if (props.dataTersimpan?.ruang === 'apresiasi' || props.dataTersimpan?.ruang === 'refleksi') {
  ruang.value = props.dataTersimpan.ruang
} else {
  const flag = pernahSalah(props.fenomenaId)
  ruang.value = flag === false ? 'apresiasi' : 'refleksi'
}

// Lencana dicatat SEGERA saat ruang ditentukan 'apresiasi' — bukan hanya
// saat "Simpan Jawaban" ditekan. Kartu Ruang Apresiasi sudah menampilkan
// lencana dan berjanji "tersimpan di Galeri Karya dan Rapor" sebelum simpan,
// jadi penanda harus ada sejak di sini. beri() idempotent: bila lencana
// sudah dimiliki, panggilan berikutnya tidak menambah entri baru.
// (Setup bisa jalan di server saat SSR — di sana beri() no-op karena
// import.meta.client false; onMounted di bawah mengulanginya di klien.)
if (ruang.value === 'apresiasi') beri(props.fenomenaId)
onMounted(() => { if (ruang.value === 'apresiasi') beri(props.fenomenaId) })

const jawaban = ref<string[]>([...(props.dataTersimpan?.jawaban || [])])
while (jawaban.value.length < 7) jawaban.value.push('')
const diPeriksa = ref(false)
const tersimpan = ref(!!props.dataTersimpan)

const soalRefleksi = computed(() => {
  const p = refleksi.value?.pantun || []
  const akhir = (i: number) => (p[i] || '').replace(/[,.;!?]+$/, '').split(/\s+/).pop() || ''
  const k = refleksi.value?.kunci
  return [
    { label: 'Pantun di atas terdiri atas (1) ________ baris.', kunciTampil: k?.jumlahBaris || '', cek: (v: string) => v.replace(/\D/g, '') === (k?.jumlahBaris || '') },
    { label: 'Sampiran pantun terdapat pada baris (2) ________.', kunciTampil: k?.sampiran || '', cek: (v: string) => { const d = new Set(v.replace(/\D/g, '').split('')); return d.has('1') && d.has('2') && d.size === 2 } },
    { label: 'Isi terdapat pada baris (3) ________.', kunciTampil: k?.isi || '', cek: (v: string) => { const d = new Set(v.replace(/\D/g, '').split('')); return d.has('3') && d.has('4') && d.size === 2 } },
    { label: 'Pola sajak pantun tersebut adalah (4) ________.', kunciTampil: k?.sajak || '', cek: (v: string) => v.toLowerCase().replace(/[^a-z]/g, '') === (k?.sajak || '').toLowerCase() },
    { label: `Kata "${akhir(0)}" pada baris pertama berima dengan kata (5) ________.`, kunciTampil: k?.rimaBaris1 || '', cek: (v: string) => v.trim().toLowerCase() === (k?.rimaBaris1 || '').toLowerCase() },
    { label: `Kata "${akhir(1)}" pada baris kedua berima dengan kata (6) ________.`, kunciTampil: k?.rimaBaris2 || '', cek: (v: string) => v.trim().toLowerCase() === (k?.rimaBaris2 || '').toLowerCase() },
    { label: 'Baris ketiga terdiri atas (7) ________ suku kata.', kunciTampil: k?.sukuBaris3 || '', cek: (v: string) => v.replace(/\D/g, '') === (k?.sukuBaris3 || '') },
  ]
})
const semuaTerisi = computed(() => jawaban.value.slice(0, 7).every(v => (v || '').trim().length > 0))
function benarIsian(i: number) { return soalRefleksi.value[i]?.cek(jawaban.value[i] || '') || false }
const semuaBenar = computed(() => soalRefleksi.value.every((_, i) => benarIsian(i)))
const bisaSimpan = computed(() => {
  if (tersimpan.value) return false
  if (ruang.value === 'apresiasi') return true
  return semuaBenar.value
})
function periksa() { diPeriksa.value = true }

function simpan() {
  if (!bisaSimpan.value) return
  if (ruang.value === 'apresiasi') beri(props.fenomenaId)
  antrekan({
    phenomenon_id: props.fenomenaId, stage_id: 'ekspresikan', content_version: 'v2-revisi', base_version: 0,
    response_payload: {
      ruang: ruang.value,
      jawaban: ruang.value === 'refleksi' ? jawaban.value : null,
      lencana: ruang.value === 'apresiasi' ? (lencana.value?.nama || null) : null,
    },
    context: { activity_id: `${props.fenomenaId}-ekspresikan`, activity_version: 'v2-revisi' },
  })
  tersimpan.value = true
  emit('selesai')
}
</script>
