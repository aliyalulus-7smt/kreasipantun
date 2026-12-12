<!-- Formulir tulis satu pantun (dipakai 2x di Asah revisi: tugas spesifik
     + tugas dari Kenali). Baris yang disediakan soal tidak dirender sebagai
     kolom input (aturan 23 Okt). Cek pantun benar + kamus kata berima
     mengikuti pola TulisTahap v2; gerbang simpan tetap cekPantunBenar. -->
<template>
  <div class="space-y-5">
    <div class="card !rounded-2xl p-4 bg-amber-50/70 border !border-amber-100">
      <p class="font-semibold text-slate-700 text-sm">{{ instruksi }}</p>
      <div v-if="data.kataKunci" class="flex flex-wrap gap-2 mt-3">
        <span v-for="k in data.kataKunci" :key="k" class="pill bg-amber-100 text-amber-700 !px-4 !py-1.5">🔑 {{ k }}</span>
      </div>
      <p v-if="data.gagasan" class="mt-2 text-sm font-bold text-amber-700">💡 {{ data.gagasan }}</p>
      <p v-if="data.pesan" class="mt-2 text-sm font-bold text-amber-700">📜 {{ data.pesan }}</p>
      <p v-if="data.perintah" class="mt-2 text-sm font-bold text-amber-700">🎯 {{ data.perintah }}</p>
      <div v-if="data.isi" class="mt-3 bg-white rounded-xl p-3 space-y-1">
        <p class="text-xs font-bold text-slate-400">Isi yang disediakan:</p>
        <p v-for="(b, i) in data.isi" :key="i" class="font-display font-semibold text-slate-700 text-sm">{{ b }}</p>
      </div>
      <div v-if="data.sampiran" class="mt-3 bg-white rounded-xl p-3 space-y-1">
        <p class="text-xs font-bold text-slate-400">Sampiran yang disediakan:</p>
        <p v-for="(b, i) in data.sampiran" :key="i" class="font-display font-semibold text-slate-700 text-sm">{{ b }}</p>
      </div>
    </div>

    <!-- Tantangan via roda spin -->
    <div v-if="data.tantangan" class="card !rounded-2xl p-4">
      <p class="font-display font-bold text-slate-700 mb-1 text-center">🎯 Tantanganmu Ditentukan Roda Spin</p>
      <p class="text-xs font-semibold text-slate-400 text-center mb-4">Putar rodanya — tantangan yang berhenti di jarum adalah tugasmu.</p>
      <RodaSpin :segments="segmenTantangan" :awal-indeks="tantanganKe" :nonaktif="disabled || tantanganDipilih" @hasil="terimaSpin" />
      <div v-if="tantanganDipilih" class="mt-4 bg-amber-50 rounded-xl p-3.5">
        <p class="text-xs font-bold text-amber-600 mb-1">🎯 Tantanganmu (Tantangan {{ tantanganKe + 1 }}):</p>
        <p class="font-semibold text-slate-700 text-sm">{{ data.tantangan[tantanganKe] }}</p>
        <p v-if="!disabled" class="text-[11px] font-semibold text-slate-400 mt-1.5">Roda hanya bisa diputar satu kali — hasil putaran inilah tantanganmu.</p>
      </div>
      <p v-else class="text-center text-sm font-bold text-slate-400 mt-3">Putar rodanya dulu untuk mendapat tantanganmu 🎡</p>
    </div>

    <div class="card !rounded-2xl p-5">
      <p class="font-display font-bold text-slate-700 mb-3">✍️ Pantunmu</p>
      <div class="space-y-2.5">
        <template v-for="i in 4" :key="i">
          <div v-if="!soal.has(i - 1)">
            <label class="text-xs font-bold" :class="i <= 2 ? 'text-lime-700' : 'text-amber-600'">
              Baris {{ i }} {{ i <= 2 ? '(sampiran)' : '(isi)' }}
            </label>
            <input :value="modelValue[i - 1]" :disabled="disabled" @focus="barisFokus = i - 1" @input="ubah(i - 1, ($event.target as HTMLInputElement).value)"
              class="w-full bg-conlow rounded-xl px-4 py-2.5 font-semibold text-ink placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition disabled:bg-slate-100 disabled:text-slate-500" :placeholder="`Tulis baris ${i}...`" maxlength="120" />
          </div>
        </template>
      </div>
    </div>

    <!-- Cek pantun benar: tampil saat siswa mulai menulis -->
    <div v-if="adaIsian && !disabled" class="card !rounded-2xl p-4">
      <p class="font-display font-bold text-slate-700 text-sm mb-2">🔍 Cek Pantunmu</p>
      <div class="space-y-1 text-sm font-semibold">
        <p v-for="i in 4" :key="i" :class="(cek.suku[i - 1] >= 8 && cek.suku[i - 1] <= 12) ? 'text-emerald-600' : 'text-rose-500'">
          Baris {{ i }}: {{ cek.suku[i - 1] }} suku kata
          {{ (cek.suku[i - 1] >= 8 && cek.suku[i - 1] <= 12) ? '✓ (8–12)' : '✗ (harus 8–12)' }}
        </p>
        <p :class="cek.sajakOk ? 'text-emerald-600' : 'text-rose-500'">
          Sajak a-b-a-b: {{ cek.sajakOk ? '✓ cocok' : '✗ akhir baris 1 & 3 harus sama, begitu pula 2 & 4' }}
        </p>
        <p v-if="modeAkhir" :class="cekAkhirHasil.ok ? 'text-emerald-600' : 'text-amber-600'">
          {{ modeAkhir === 'tanya' ? '❓' : '📣' }} {{ cekAkhirHasil.pesan }}
        </p>
      </div>
      <p v-if="!cek.valid" class="text-xs font-semibold text-slate-400 mt-2">Perbaiki pantunmu hingga semua cek hijau — tombol Simpan aktif setelah itu.</p>
      <p v-else class="text-xs font-bold text-emerald-600 mt-2">Pantunmu sudah benar dan siap disimpan ✓</p>
    </div>

    <!-- Kamus kata berima (satu panel) -->
    <div class="card !rounded-2xl p-4">
      <button class="w-full flex items-center justify-between" @click="tampilRima = !tampilRima">
        <span class="font-display font-bold text-slate-700">📖 Kamus Kata Berima <span class="text-xs font-semibold text-slate-400">(opsional)</span></span>
        <span class="text-xl">{{ tampilRima ? '▲' : '▼' }}</span>
      </button>
      <p v-if="!tampilRima" class="text-xs font-semibold text-slate-500 mt-1">Klik untuk melihat kamus kata berima sebagai referensi menyusun pantunmu.</p>
      <div v-if="tampilRima" class="mt-4 border-2 border-amber-200 bg-amber-50/50 rounded-2xl p-4">
        <p class="text-xs font-semibold text-slate-500 mb-3">Pilih akhiran, lalu klik kata untuk memasukkannya ke baris pantun yang sedang kamu isi.</p>
        <p class="text-xs font-bold text-slate-500 mb-2">Akhiran:</p>
        <div class="flex flex-wrap gap-1.5 mb-3">
          <button v-for="g in rimaGabung" :key="g.akhiran" @click="akhiranPilihan = g.akhiran"
            class="pill !text-xs border-2 transition"
            :class="akhiranPilihan === g.akhiran ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'">
            {{ g.akhiran }}
          </button>
        </div>
        <div v-if="kelompokDipilih()">
          <p class="text-xs font-bold text-slate-500 mb-2">Kata (klik untuk memasukkan):</p>
          <div class="space-y-2 max-h-48 overflow-y-auto pr-1">
            <div v-for="kat in (['benda', 'sifat', 'kerja'] as const)" :key="kat">
              <template v-if="kataKategori(kat).length">
                <p class="text-xs font-bold text-slate-400 mb-1">{{ labelKategori[kat] }}</p>
                <div class="flex flex-wrap gap-1.5">
                  <button v-for="w in kataKategori(kat)" :key="w.teks" @click="sisipKata(w.teks)"
                    class="pill !text-xs border-2 bg-white text-slate-600 border-slate-200 hover:border-amber-300 transition">{{ w.teks }}</button>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
      <p v-if="pesanSisip" class="mt-3 text-center text-sm font-bold text-emerald-600">{{ pesanSisip }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { referensiRima, labelKategori, type KelompokRima } from '~/data/rima'
import { cekPantunBenar } from '~/utils/validatePantun'
import { barisSoal, cekAkhir, type ModeAkhir } from '~/utils/tugasTulis'

const props = defineProps<{
  instruksi: string
  data: Record<string, any>
  modelValue: string[]
  disabled?: boolean
  tantanganKe?: number
  tantanganDipilih?: boolean
  modeAkhir?: ModeAkhir
}>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: string[]): void
  (e: 'tantangan', idx: number): void
}>()

const soal = computed(() => barisSoal(props.data))
const cek = computed(() => cekPantunBenar(props.modelValue))
const adaIsian = computed(() => props.modelValue.some(b => b.trim().length > 0))
const cekAkhirHasil = computed(() => cekAkhir(props.modelValue, props.modeAkhir || null))

function ubah(i: number, v: string) {
  const next = [...props.modelValue]
  next[i] = v
  emit('update:modelValue', next)
}

const segmenTantangan = computed(() =>
  (props.data.tantangan || []).map((_: string, i: number) => ({ label: `Tantangan ${i + 1}`, indeks: i })))
function terimaSpin(seg: { indeks: number }) { emit('tantangan', seg.indeks) }

/** Kamus = referensi bawaan + kata tambahan per fenomena (dokumen revisi). */
const rimaGabung = computed<KelompokRima[]>(() => {
  const tambahan = (props.data.tambahanRima || []) as { akhiran: string; kata: { teks: string; kategori: 'benda' | 'sifat' | 'kerja' }[] }[]
  if (!tambahan.length) return referensiRima
  const gabung: KelompokRima[] = referensiRima.map(g => ({ akhiran: g.akhiran, kata: [...g.kata] }))
  for (const t of tambahan) {
    const g = gabung.find(x => x.akhiran === t.akhiran)
    if (g) { for (const w of t.kata) if (!g.kata.some(x => x.teks.toLowerCase() === w.teks.toLowerCase())) g.kata.push(w) }
    else gabung.push({ akhiran: t.akhiran, kata: [...t.kata] })
  }
  return gabung
})
const tampilRima = ref(false)
const akhiranPilihan = ref<string | null>(null)
const barisFokus = ref<number | null>(null)
const pesanSisip = ref('')
function kelompokDipilih() { return rimaGabung.value.find(g => g.akhiran === akhiranPilihan.value) || null }
function kataKategori(kat: 'benda' | 'sifat' | 'kerja') { return (kelompokDipilih()?.kata || []).filter(w => w.kategori === kat) }
function sisipKata(kata: string) {
  let target: number | undefined
  if (barisFokus.value !== null && !soal.value.has(barisFokus.value)) target = barisFokus.value
  else target = [0, 1, 2, 3].find(i => !soal.value.has(i))
  if (target === undefined) return
  const kini = props.modelValue[target]
  const next = [...props.modelValue]
  next[target] = kini.trim() ? `${kini.replace(/\s+$/, '')} ${kata}` : kata.charAt(0).toUpperCase() + kata.slice(1)
  emit('update:modelValue', next)
  barisFokus.value = target
  pesanSisip.value = `Kata "${kata}" ditambahkan ke baris ${target + 1} ✓`
  setTimeout(() => { pesanSisip.value = '' }, 2600)
}
</script>
