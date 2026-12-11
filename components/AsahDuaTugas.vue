<!-- Asah revisi: 2 tugas tulis + tips + checklist.
     Tugas 1 = tugas spesifik per fenomena (kata kunci / sampiran / isi /
     tantangan / pertanyaan / ajakan). Tugas 2 = tulis pantun berdasarkan
     tahap Kenali. Checklist menilai karya (2 item otomatis dari pantun
     Tugas 1, 2 item manual). Simpan aktif bila kedua pantun lolos
     cekPantunBenar (+ baris akhir pertanyaan untuk F7) dan checklist penuh. -->
<template>
  <div class="space-y-5">
    <div class="card !rounded-2xl p-4 bg-sky-50/70 border !border-sky-100">
      <p class="font-display font-bold text-slate-700 text-sm">💡 {{ TIPS_ASAH.judul }}: {{ TIPS_ASAH.isi }}</p>
      <p class="text-sm font-semibold text-slate-500 mt-1">{{ TIPS_ASAH.penjelasan }}</p>
    </div>

    <div>
      <p class="font-display font-bold text-slate-700 mb-3">📝 Tugas 1 — {{ judulTugas1 }}</p>
      <TulisForm :instruksi="asah.instruksi" :data="asah.data" :model-value="baris1" :disabled="tersimpan"
        :tantangan-ke="tantanganKe" :tantangan-dipilih="tantanganDipilih" :mode-akhir="modeAkhir"
        @update:model-value="baris1 = $event" @tantangan="pilihTantangan" />
    </div>

    <div>
      <p class="font-display font-bold text-slate-700 mb-3">📝 Tugas 2 — Tulis Pantun dari Kenali</p>
      <div v-if="kenaliJawaban" class="card !rounded-2xl p-4 bg-violet-50/70 border !border-violet-100 mb-5">
        <p class="font-display font-bold text-slate-700 text-sm mb-2">Ingat tahap Kenali — pertanyaan & jawabanmu:</p>
        <ol v-if="kenaliPertanyaan.length" class="list-decimal ml-4 mb-2 space-y-1">
          <li v-for="(t, i) in kenaliPertanyaan" :key="i" class="text-sm font-semibold text-slate-500 leading-relaxed">{{ t }}</li>
        </ol>
        <p class="text-xs font-bold text-slate-400 mb-0.5">Jawabanmu:</p>
        <p class="text-sm font-semibold text-slate-600 leading-relaxed whitespace-pre-line">{{ kenaliJawaban }}</p>
      </div>
      <TulisForm instruksi="Tuliskan sebuah pantun berdasarkan apa yang kamu pelajari di tahap Kenali fenomena ini." :data="{}" :model-value="baris2" :disabled="tersimpan"
        @update:model-value="baris2 = $event" />
    </div>

    <!-- Checklist karya (dari dokumen revisi) -->
    <div class="card !rounded-2xl p-5">
      <p class="font-display font-bold text-slate-700 mb-1">📋 Checklist Karyamu</p>
      <p class="text-sm font-semibold text-slate-500 mb-4">Centang setiap pernyataan yang sudah sesuai dengan pantun Tugas 1. Item bertanda 🤖 dinilai otomatis.</p>
      <div class="space-y-2.5">
        <div v-for="(it, i) in checklist" :key="i">
          <button @click="toggleChecklist(i)" :disabled="otomatisAktif(i) || tersimpan"
            :class="['w-full text-left card !rounded-2xl p-4 border-2 transition flex items-start gap-3',
              nilaiChecklist(i) ? '!border-emerald-400 bg-emerald-50/60' : 'hover:border-slate-300']">
            <span :class="['w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5',
              nilaiChecklist(i) ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300']">
              <span v-if="nilaiChecklist(i)" class="text-sm">✓</span>
            </span>
            <span class="flex-1">
              <span class="font-semibold text-slate-700 text-sm">{{ it }}</span>
              <span v-if="jenisOtomatis(it)" class="ml-2 pill !px-2 !py-0.5 bg-con text-onfixvar text-[11px] font-bold align-middle">🤖 Otomatis</span>
              <span v-if="jenisOtomatis(it) === 'suku'" class="block mt-1.5 text-xs font-bold" :class="cek1.sukuOk ? 'text-emerald-600' : 'text-rose-500'">
                Pantun Tugas 1: baris 1 = {{ cek1.suku[0] }}, baris 2 = {{ cek1.suku[1] }}, baris 3 = {{ cek1.suku[2] }}, baris 4 = {{ cek1.suku[3] }} suku kata {{ cek1.sukuOk ? '— semua dalam rentang 8–12 ✓' : '— masih ada baris di luar rentang 8–12' }}
              </span>
              <span v-else-if="jenisOtomatis(it) === 'sajak'" class="block mt-1.5 text-xs font-bold" :class="cek1.sajakOk ? 'text-emerald-600' : 'text-rose-500'">
                Bunyi akhir pantun Tugas 1: {{ cek1.akhir.join(' · ') }} {{ cek1.sajakOk ? '— membentuk sajak a-b-a-b ✓' : '— belum membentuk sajak a-b-a-b (baris 1 = 3 dan 2 = 4)' }}
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="!tersimpan && daftarKurang.length" class="card !rounded-2xl p-5 border-2 !border-rose-300 bg-rose-50/70">
      <p class="font-display font-bold text-rose-600 mb-2">⚠️ Belum bisa simpan — masih ada yang kurang:</p>
      <ul class="list-disc list-inside space-y-1.5 text-sm font-semibold text-rose-500">
        <li v-for="(k, i) in daftarKurang" :key="i">{{ k }}</li>
      </ul>
    </div>

    <div v-if="galatSimpan" class="card !rounded-2xl p-5 border-2 !border-rose-300 bg-rose-50/70">
      <p class="font-display font-bold text-rose-600">⚠️ Karya belum tersimpan</p>
      <p class="text-sm font-semibold text-rose-500 mt-1">{{ galatSimpan }}</p>
    </div>

    <button v-if="tersimpan" class="btn-soft w-full" @click="tersimpan = false">✏️ Ubah Karya</button>
    <button v-else class="btn-primary w-full" :disabled="!bisaSimpan || menyimpan" @click="simpan">{{ menyimpan ? '⏳ Menyimpan…' : '💾 Simpan Karya' }}</button>
    <p v-if="tersimpan" class="text-center text-emerald-600 font-bold text-sm">✓ Tersimpan</p>
  </div>
</template>

<script setup lang="ts">
import { TIPS_ASAH, checklistAsah } from '~/data/revisi'
import { FENOMENA } from '~/data/fenomena'
import { cekPantunBenar, countLineSyllables, bunyiAkhir } from '~/utils/validatePantun'
import { barisAwal, cekAkhir, type ModeAkhir } from '~/utils/tugasTulis'

const props = defineProps<{ fenomenaId: string; dataTersimpan?: Record<string, any> | null; dataKenali?: Record<string, any> | null }>()
const emit = defineEmits(['selesai'])
const { antrekan } = useOutbox()

// Asah dari konten gabungan (override guru bila ada, fallback bawaan).
const { cariRevisiMerged } = useFenomena()
const revisi = computed(() => cariRevisiMerged(props.fenomenaId))
const asah = computed(() => revisi.value?.asah || { tipe: '', instruksi: '', data: {} })
const fenomena = computed(() => FENOMENA.find(f => f.id === props.fenomenaId))
const checklist = computed(() => checklistAsah(fenomena.value?.nama || ''))
// Kotak pengingat Tugas 2 menampilkan pertanyaan pemantik tahap Kenali
// BERSAMA jawaban siswa (tanggapan yang ia tulis) — jawaban saja tanpa
// pertanyaan membingungkan (3 Des 2026). Bila belum ada jawaban
// tersimpan, kotak disembunyikan.
const kenaliJawaban = computed(() => String(props.dataKenali?.tanggapan || '').trim())
// Pertanyaan pemantik tahap Kenali untuk fenomena ini.
const kenaliPertanyaan = computed(() => (((fenomena.value as any)?.tahap?.kenali?.data?.pertanyaan || []) as string[]))

const judulTugas1 = computed(() => ({
  'tulis-kata-kunci': 'Tulis dari Kata Kunci',
  'lengkapi-isi': 'Tulis Isi dari Sampiran',
  'tulis-sampiran': 'Tulis Sampiran dari Isi',
  'tulis-tantangan': 'Tulis dari Tantangan',
  'tulis-pertanyaan': 'Tulis Pantun Pertanyaan',
  'tulis-ajakan': 'Tulis Pantun Ajakan',
}[asah.value.tipe] || 'Tulis Pantun'))
const modeAkhir = computed<ModeAkhir>(() =>
  asah.value.tipe === 'tulis-pertanyaan' ? 'tanya' : asah.value.tipe === 'tulis-ajakan' ? 'ajakan' : null)

const tugasTersimpan = (props.dataTersimpan?.tugas || []) as any[]
const baris1 = ref<string[]>(tugasTersimpan[0]?.baris?.length === 4 ? [...tugasTersimpan[0].baris] : barisAwal(asah.value.data))
const baris2 = ref<string[]>(tugasTersimpan[1]?.baris?.length === 4 ? [...tugasTersimpan[1].baris] : ['', '', '', ''])
const tantanganKe = ref<number>(tugasTersimpan[0]?.tantanganKe ?? 0)
const tantanganDipilih = ref<boolean>(!!props.dataTersimpan && (tugasTersimpan[0]?.tantanganKe !== undefined || !asah.value.data.tantangan))
const centang = ref<Record<number, boolean>>({})
if (Array.isArray(props.dataTersimpan?.checklist)) {
  props.dataTersimpan!.checklist.forEach((v: any, i: number) => { centang.value[i] = !!v })
}
const tersimpan = ref(!!props.dataTersimpan)
// Kunci anti-klik-ganda (3 Des 2026): true selama satu proses simpan
// masih jalan — tombol nonaktif + berlabel "Menyimpan…".
const menyimpan = ref(false)
const galatSimpan = ref('')

function pilihTantangan(idx: number) { tantanganKe.value = idx; tantanganDipilih.value = true }

const cek1 = computed(() => {
  const c = cekPantunBenar(baris1.value)
  const suku = baris1.value.map(l => countLineSyllables(l))
  return { ...c, suku, sukuOk: suku.every(n => n >= 8 && n <= 12), akhir: baris1.value.map(bunyiAkhir) }
})
const cek2 = computed(() => cekPantunBenar(baris2.value))
const akhir1 = computed(() => cekAkhir(baris1.value, modeAkhir.value))

function jenisOtomatis(it: string): 'suku' | 'sajak' | null {
  const t = (it || '').toLowerCase()
  if (t.includes('suku kata')) return 'suku'
  if (t.includes('sajak') || t.includes('a-b-a-b')) return 'sajak'
  return null
}
function otomatisAktif(i: number) { return !!jenisOtomatis(checklist.value[i] || '') }
function nilaiChecklist(i: number): boolean {
  const jenis = jenisOtomatis(checklist.value[i] || '')
  if (jenis === 'suku') return cek1.value.sukuOk
  if (jenis === 'sajak') return cek1.value.sajakOk
  return !!centang.value[i]
}
function toggleChecklist(i: number) {
  if (otomatisAktif(i)) return
  centang.value = { ...centang.value, [i]: !centang.value[i] }
}
const checklistPenuh = computed(() => checklist.value.every((_, i) => nilaiChecklist(i)))
const bisaSimpan = computed(() => !tersimpan.value && cek1.value.valid && cek2.value.valid
  && (modeAkhir.value !== 'tanya' || akhir1.value.ok)
  && (!asah.value.data.tantangan || tantanganDipilih.value) && checklistPenuh.value)
const daftarKurang = computed(() => {
  const kurang: string[] = []
  if (!cek1.value.valid) kurang.push('Pantun Tugas 1 belum lolos cek pantun benar (4 baris, 8–12 suku kata, sajak a-b-a-b).')
  if (modeAkhir.value === 'tanya' && !akhir1.value.ok) kurang.push(akhir1.value.pesan)
  if (!cek2.value.valid) kurang.push('Pantun Tugas 2 (dari Kenali) belum lolos cek pantun benar.')
  if (asah.value.data.tantangan && !tantanganDipilih.value) kurang.push('Putar roda spin dulu untuk mendapat tantanganmu.')
  if (!checklistPenuh.value) kurang.push('Checklist karyamu belum semua tercentang.')
  return kurang
})

async function simpan() {
  // Cegah klik ganda (3 Des 2026): selama satu proses simpan masih
  // jalan, klik berikutnya ditolak — tombol juga nonaktif + berlabel
  // "Menyimpan…". Tanpa ini, dua klik cepat mengirim 2× POST dan karya
  // yang sama masuk 2x: GET-dedupe di bawah tidak menolong bila kedua
  // panggilan berjalan bersamaan (keduanya GET sebelum ada yang POST).
  // Kunci disetel sinkron sebelum await pertama, jadi klik kedua di
  // tick yang sama pun tertolak. Gagal simpan → kunci dibuka lagi agar
  // siswa bisa mencoba ulang.
  if (menyimpan.value || !bisaSimpan.value) return
  menyimpan.value = true
  try {
  galatSimpan.value = ''
  const tugas = [
    { judul: judulTugas1.value, baris: baris1.value.map(b => b.trim()), tantangan: asah.value.data.tantangan?.[tantanganKe.value] || null, tantanganKe: tantanganKe.value },
    { judul: 'Tulis Pantun dari Kenali', baris: baris2.value.map(b => b.trim()) },
  ]
  antrekan({
    phenomenon_id: props.fenomenaId, stage_id: 'asah', content_version: 'v2-revisi', base_version: 0,
    response_payload: { tugas, checklist: checklist.value.map((_, i) => nilaiChecklist(i)) },
    context: { activity_id: `${props.fenomenaId}-asah`, activity_version: 'v2-revisi' },
  })
  // Simpan kedua karya via BFF. JANGAN klaim "Tersimpan" bila ada POST
  // yang gagal (2 Des 2026: kegagalan yang dulu ditelan diam-diam membuat
  // tahap "Tersimpan" tapi Karya tetap kosong). Karya yang sudah ada di
  // galeri (larik sama) tidak diposting ulang — cegah duplikat saat
  // simpan ulang via "Ubah Karya".
  let sudahAda = new Set<string>()
  try {
    const r = await $fetch<{ data: { items: any[] } }>(`/api/v1/works?phenomenon_id=${encodeURIComponent(props.fenomenaId)}&limit=100`)
    sudahAda = new Set((r.data.items || []).map((w: any) => [w.larik1, w.larik2, w.larik3, w.larik4].map((s: any) => String(s || '').trim()).join('\n')))
  } catch {}
  const gagal: string[] = []
  for (const t of tugas) {
    const kunci = t.baris.join('\n')
    if (sudahAda.has(kunci)) continue
    try {
      await $fetch('/api/v1/works', {
        method: 'POST',
        body: {
          phenomenon_id: props.fenomenaId,
          larik1: t.baris[0], larik2: t.baris[1], larik3: t.baris[2], larik4: t.baris[3],
          is_final: true,
        },
      })
    } catch (e: any) {
      gagal.push(pesanGalatKarya(e))
    }
  }
  if (gagal.length) {
    galatSimpan.value = gagal[0]
    return
  }
  tersimpan.value = true
  emit('selesai')
  } finally {
    menyimpan.value = false
  }
}
function pesanGalatKarya(e: any): string {
  const status = e?.response?.status || e?.statusCode
  if (status === 401 || status === 403) return 'Sesi login berakhir. Masuk lagi, lalu tekan Simpan Karya.'
  const pesan = e?.data?.message || e?.message
  if (status === 422 && pesan) return String(pesan)
  return 'Karya gagal tersimpan (gangguan jaringan/server). Periksa koneksi, lalu tekan Simpan Karya lagi.'
}
</script>
