<!-- Evaluasi revisi: Lembar Refleksi Diri (10 pernyataan: 5 struktur/
     kaidah + 5 kreativitas, dijawab Ya/Belum — jawaban jujur "Belum" tidak
     menghalangi) + kolom refleksi bebas (wajib) + Rapor: Kartu Apresiasi
     bila mendapat lencana, teks motivasi "Jangan Berkecil Hati!" bila tidak. -->
<template>
  <div class="space-y-5">
    <div class="card !rounded-2xl p-5">
      <p class="font-display font-bold text-slate-700 mb-1">📋 Lembar Refleksi Diri Menulis Pantun</p>
      <p class="text-sm font-semibold text-slate-500 mb-4">Jawablah dengan jujur — jawaban "Belum" bukan kesalahan, tapi peta belajarmu berikutnya.</p>

      <p class="font-bold text-slate-700 text-sm mt-2 mb-2">Struktur dan Kaidah Kebahasaan Pantun</p>
      <div class="space-y-2 mb-5">
        <div v-for="(it, i) in REFLEKSI_DIRI.struktur" :key="i" class="card !rounded-2xl p-4">
          <p class="font-semibold text-slate-700 text-sm mb-2.5">{{ it }}</p>
          <div class="flex gap-2">
            <button @click="jawab(i, true)" :disabled="tersimpan"
              :class="['pill !px-5 !py-2 border-2 transition text-sm', jawaban[i] === true ? '!bg-emerald-100 !border-emerald-400' : 'hover:border-emerald-300']">✅ Ya</button>
            <button @click="jawab(i, false)" :disabled="tersimpan"
              :class="['pill !px-5 !py-2 border-2 transition text-sm', jawaban[i] === false ? '!bg-amber-100 !border-amber-400' : 'hover:border-amber-300']">⏳ Belum</button>
          </div>
        </div>
      </div>

      <p class="font-bold text-slate-700 text-sm mb-2">Kreativitas Menulis Pantun</p>
      <div class="space-y-2">
        <div v-for="(it, i) in REFLEKSI_DIRI.kreativitas" :key="i" class="card !rounded-2xl p-4">
          <p class="font-semibold text-slate-700 text-sm mb-2.5">{{ it }}</p>
          <div class="flex gap-2">
            <button @click="jawab(i + 5, true)" :disabled="tersimpan"
              :class="['pill !px-5 !py-2 border-2 transition text-sm', jawaban[i + 5] === true ? '!bg-emerald-100 !border-emerald-400' : 'hover:border-emerald-300']">✅ Ya</button>
            <button @click="jawab(i + 5, false)" :disabled="tersimpan"
              :class="['pill !px-5 !py-2 border-2 transition text-sm', jawaban[i + 5] === false ? '!bg-amber-100 !border-amber-400' : 'hover:border-amber-300']">⏳ Belum</button>
          </div>
        </div>
      </div>
    </div>

    <div class="card !rounded-2xl p-5">
      <label class="block font-bold text-slate-700 mb-1.5 text-sm">💭 Refleksimu (wajib diisi)</label>
      <textarea v-model="refleksiBebas" rows="3" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition disabled:bg-slate-100" :disabled="tersimpan" placeholder="Apa yang sudah bagus dan apa yang ingin kamu perbaiki?" />
    </div>

    <!-- Rapor -->
    <div class="card !rounded-2xl p-5 md:p-6 text-center border-2" :class="punyaLencana ? '!border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50' : '!border-lime-200 bg-lime-50/60'">
      <p class="font-display font-bold text-slate-700 mb-3">📜 Rapor Menulis Pantun</p>
      <template v-if="punyaLencana && lencana">
        <img :src="lencana.gambar" :alt="'Lencana ' + lencana.nama" class="w-36 mx-auto mb-2" />
        <p class="text-amber-500 font-extrabold tracking-widest">★ ★ ★ ★ ★</p>
        <p class="font-display font-extrabold text-lg text-slate-800 mt-1">Kartu Apresiasi — {{ namaFenomena }}</p>
        <p class="font-display font-bold text-amber-700 mt-1">Lencana: {{ lencana.nama }}</p>
        <p class="text-sm font-semibold text-slate-600 mt-2 leading-relaxed">{{ lencana.pesan }}</p>
      </template>
      <template v-else>
        <p class="font-display font-extrabold text-xl text-slate-800">{{ motivasi.judul }}</p>
        <p class="font-display font-bold text-lime-800">{{ motivasi.subjudul }}</p>
        <p class="text-sm font-semibold text-slate-600 mt-2 leading-relaxed">{{ motivasi.isi }}</p>
      </template>
    </div>

    <button v-if="tersimpan" class="btn-soft w-full" @click="tersimpan = false">✏️ Ubah Evaluasi</button>
    <button v-else class="btn-primary w-full" :disabled="!bisaSimpan" @click="simpan">💾 Simpan Evaluasi</button>
    <p v-if="tersimpan" class="text-center text-emerald-600 font-bold text-sm">✓ Tersimpan</p>
  </div>
</template>

<script setup lang="ts">
import { REFLEKSI_DIRI, MOTIVASI_STANDAR, MOTIVASI_TERAKHIR } from '~/data/revisi'
import { FENOMENA } from '~/data/fenomena'
import { cariLencana } from '~/data/lencana'

const props = defineProps<{ fenomenaId: string; dataTersimpan?: Record<string, any> | null }>()
const emit = defineEmits(['selesai'])
const { antrekan } = useOutbox()
const { punya } = useLencana()
const { serverFenomena, muat } = useLencanaServer()
// Fallback server: lencana tetap tampil walau localStorage perangkat kosong
// (mis. diraih sebelum Simpan, atau ganti perangkat). Diambil sekali saat
// mount; gagal = dianggap tidak ada, render tidak diblokir.
onMounted(() => { muat() })

const jawaban = ref<Record<number, boolean>>({ ...(props.dataTersimpan?.pernyataan || {}) })
const refleksiBebas = ref(props.dataTersimpan?.refleksi || '')
const tersimpan = ref(!!props.dataTersimpan)

const namaFenomena = computed(() => FENOMENA.find(f => f.id === props.fenomenaId)?.nama || props.fenomenaId)
const lencana = computed(() => cariLencana(props.fenomenaId))
const punyaLencana = computed(() => punya(props.fenomenaId) || (serverFenomena.value || []).includes(props.fenomenaId))
const motivasi = computed(() => (props.fenomenaId === 'hidup-sehat' ? MOTIVASI_TERAKHIR : MOTIVASI_STANDAR))

function jawab(i: number, v: boolean) { jawaban.value = { ...jawaban.value, [i]: v } }
const semuaTerjawab = computed(() => Object.keys(jawaban.value).length >= 10)
const bisaSimpan = computed(() => !tersimpan.value && semuaTerjawab.value && refleksiBebas.value.trim().length > 0)

function simpan() {
  if (!bisaSimpan.value) return
  antrekan({
    phenomenon_id: props.fenomenaId, stage_id: 'evaluasi', content_version: 'v2-revisi', base_version: 0,
    response_payload: { pernyataan: jawaban.value, refleksi: refleksiBebas.value.trim() },
    context: { activity_id: `${props.fenomenaId}-evaluasi`, activity_version: 'v2-revisi' },
  })
  tersimpan.value = true
  emit('selesai')
}
</script>
