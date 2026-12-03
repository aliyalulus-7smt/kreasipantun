<template>
  <!-- Disembunyikan total bila fitur belum aktif di server (tersedia:false):
       bukan error kasar, kartu karya tetap tampil seperti biasa. -->
  <div v-if="tersedia" class="mt-3 pt-3 border-t border-slate-100">
    <div class="flex items-center gap-2">
      <button type="button" :disabled="memprosesLike" :aria-pressed="disukai"
        class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold transition active:scale-95 disabled:opacity-60"
        :class="disukai ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-500'"
        @click="toggleLike">
        {{ disukai ? '❤️' : '🤍' }} {{ jumlahLike }}
      </button>
      <span class="text-xs font-bold text-slate-400">{{ komentar.length }} komentar</span>
    </div>

    <!-- Penilaian teman (5 aspek rubrik) + penilaian guru -->
    <div v-if="penilaian.tersedia" class="mt-4 rounded-2xl bg-violet-50/70 border border-violet-100 p-3">
      <div class="flex items-center justify-between gap-2">
        <p class="font-display font-bold text-sm text-slate-700">⭐ Penilaian Teman</p>
        <span class="text-[11px] font-bold text-slate-400">{{ penilaian.ringkasan.total_penilai ? `Dinilai ${penilaian.ringkasan.total_penilai} teman` : 'Belum ada yang menilai' }}</span>
      </div>
      <ul class="mt-2 space-y-1">
        <li v-for="a in ASPEK_PENILAIAN" :key="a.id" class="flex items-center justify-between gap-2 text-sm">
          <span class="font-semibold text-slate-600">{{ a.nama }}</span>
          <span class="font-extrabold text-violet-600 shrink-0">✓ {{ jumlahAspek(a.id) }}</span>
        </li>
      </ul>

      <!-- Form: hanya teman sekelas (bukan pemilik karya) -->
      <div v-if="peran === 'teman'" class="mt-3 pt-3 border-t border-violet-100">
        <p class="text-xs font-bold text-slate-500 mb-2">Centang aspek yang menurutmu terpenuhi di pantun ini:</p>
        <div class="space-y-1.5">
          <label v-for="a in ASPEK_PENILAIAN" :key="a.id"
            class="flex items-start gap-2.5 rounded-xl bg-white border border-slate-200 px-3 py-2 cursor-pointer active:scale-[0.99]">
            <input type="checkbox" :value="a.id" v-model="centangSaya" class="accent-sky-500 w-5 h-5 shrink-0 mt-0.5" />
            <span class="min-w-0">
              <span class="block text-sm font-bold text-slate-700">{{ a.nama }}</span>
              <span class="block text-xs font-medium text-slate-500 leading-snug">{{ a.indikator }}</span>
            </span>
          </label>
        </div>
        <button type="button" class="kp-btn-primary !px-4 !py-2 text-sm mt-3" :disabled="menyimpanPenilaian" @click="simpanPenilaian">
          {{ menyimpanPenilaian ? 'Menyimpan…' : (penilaian.centang_saya.length ? 'Perbarui Penilaian' : 'Simpan Penilaian') }}
        </button>
        <p v-if="pesanPenilaian" class="text-emerald-600 text-xs font-bold mt-1.5">{{ pesanPenilaian }}</p>
        <p v-if="pesanPenilaianError" class="text-rose-500 text-xs font-bold mt-1.5">{{ pesanPenilaianError }}</p>
      </div>

      <!-- Penilaian guru: selalu tampil untuk pemilik karya & guru
           (tabel 5 aspek rubrik; "Belum dinilai" bila guru belum menilai). -->
      <div v-if="peran === 'pemilik' || peran === 'guru'" class="mt-3 pt-3 border-t border-violet-100">
        <div class="flex items-center justify-between gap-2">
          <p class="font-display font-bold text-sm text-slate-700">🎓 Nilai Guru</p>
          <span v-if="penilaian.guru" class="font-display font-extrabold text-lg text-violet-600">{{ penilaian.guru.nilai }}<span class="text-xs text-slate-400">/100</span></span>
          <span v-else class="text-xs font-bold text-slate-400">Belum dinilai</span>
        </div>
        <ul class="mt-2 space-y-1">
          <li v-for="a in ASPEK_PENILAIAN" :key="a.id" class="flex items-center justify-between gap-2 text-sm">
            <span class="font-semibold text-slate-600">{{ a.nama }}</span>
            <span v-if="penilaian.guru?.skor?.[a.id]" class="font-extrabold text-violet-600">{{ penilaian.guru.skor[a.id] }}<span class="text-xs font-bold text-slate-400">/4</span></span>
            <span v-else :class="penilaian.guru?.centang?.includes(a.id) ? 'font-extrabold text-emerald-600' : 'font-bold text-slate-300'">{{ penilaian.guru?.centang?.includes(a.id) ? '✓' : '○' }}</span>
          </li>
        </ul>
        <p v-if="penilaian.guru?.komentar" class="text-sm font-semibold text-slate-600 mt-1.5 whitespace-pre-wrap">💬 {{ penilaian.guru.komentar }}</p>
      </div>
    </div>

    <div v-if="komentar.length" class="mt-3 space-y-2">
      <div v-for="k in komentar" :key="k.id" class="bg-slate-50 rounded-xl px-3 py-2">
        <div class="flex items-start justify-between gap-2">
          <p class="text-xs font-extrabold text-slate-600">
            {{ k.nama }}
            <span class="font-bold text-slate-400">• {{ formatTgl(k.created_at) }}</span>
          </p>
          <button v-if="k.boleh_hapus" type="button" :disabled="menghapusId === k.id"
            class="text-xs font-bold text-rose-400 hover:text-rose-600 disabled:opacity-50 shrink-0"
            @click="hapusKomentar(k.id)">
            {{ menghapusId === k.id ? '…' : 'Hapus' }}
          </button>
        </div>
        <p class="text-sm font-semibold text-slate-700 mt-0.5 whitespace-pre-wrap break-words">{{ k.isi }}</p>
      </div>
    </div>

    <div class="mt-3">
      <div class="flex gap-2">
        <input v-model="isiBaru" type="text" :maxlength="MAKS" class="input-cute !py-2 text-sm flex-1 min-w-0"
          placeholder="Tulis komentar yang baik ya..." @keyup.enter="kirimKomentar" />
        <button type="button" class="kp-btn-primary !px-3.5 !py-2 text-sm shrink-0" :disabled="mengirim || !isiBaru.trim()"
          @click="kirimKomentar">
          {{ mengirim ? '…' : 'Kirim' }}
        </button>
      </div>
      <p class="text-[11px] font-bold text-slate-400 mt-1 text-right">{{ MAKS - isiBaru.length }} karakter tersisa</p>
      <p v-if="pesanError" class="text-rose-500 text-xs font-bold mt-1">{{ pesanError }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ASPEK_PENILAIAN } from '~/data/penilaian'

const MAKS = 280

const props = defineProps<{ workId: string }>()

const tersedia = ref(false)
const peran = ref('')
const jumlahLike = ref(0)
const disukai = ref(false)
const komentar = ref<any[]>([])
const isiBaru = ref('')
const memprosesLike = ref(false)
const mengirim = ref(false)
const menghapusId = ref('')
const pesanError = ref('')

// Penilaian 5 aspek (migrasi 004): ringkasan teman (anonim) + guru.
const penilaian = ref<{ tersedia: boolean; ringkasan: { total_penilai: number; per_aspek: Record<string, number> }; centang_saya: string[]; guru: any | null }>({
  tersedia: false,
  ringkasan: { total_penilai: 0, per_aspek: {} },
  centang_saya: [],
  guru: null,
})
const centangSaya = ref<string[]>([])
const menyimpanPenilaian = ref(false)
const pesanPenilaian = ref('')
const pesanPenilaianError = ref('')

onMounted(async () => {
  try {
    const r = await $fetch<{ data: any }>(`/api/v1/works/${props.workId}/interaksi`)
    if (!r.data?.tersedia) return
    tersedia.value = true
    peran.value = r.data.peran || ''
    jumlahLike.value = r.data.jumlah_like || 0
    disukai.value = !!r.data.disukai
    komentar.value = r.data.komentar || []
    if (r.data.penilaian) {
      penilaian.value = r.data.penilaian
      centangSaya.value = Array.isArray(r.data.penilaian.centang_saya) ? [...r.data.penilaian.centang_saya] : []
    }
  } catch {
    // Gagal memuat interaksi (mis. karya tidak valid lagi): sembunyikan
    // saja bagian interaksi, kartu karya tetap tampil.
    tersedia.value = false
  }
})

function jumlahAspek(id: string) {
  return penilaian.value.ringkasan?.per_aspek?.[id] ?? 0
}

async function simpanPenilaian() {
  if (menyimpanPenilaian.value) return
  pesanPenilaian.value = ''
  pesanPenilaianError.value = ''
  menyimpanPenilaian.value = true
  try {
    const r = await $fetch<{ data: { centang: string[]; ringkasan: any } }>(
      `/api/v1/works/${props.workId}/penilaian-teman`, { method: 'POST', body: { centang: centangSaya.value } })
    penilaian.value.ringkasan = r.data.ringkasan
    penilaian.value.centang_saya = r.data.centang
    pesanPenilaian.value = r.data.centang.length ? 'Penilaian tersimpan! 🎉' : 'Penilaianmu dihapus.'
  } catch (e: any) {
    pesanPenilaianError.value = e?.data?.message || e?.message || 'Gagal menyimpan penilaian.'
  } finally {
    menyimpanPenilaian.value = false
  }
}

async function toggleLike() {
  if (memprosesLike.value) return
  memprosesLike.value = true
  // Optimistic update; kembalikan bila server menolak.
  const sebelum = { disukai: disukai.value, jumlah: jumlahLike.value }
  disukai.value = !disukai.value
  jumlahLike.value += disukai.value ? 1 : -1
  try {
    const r = await $fetch<{ data: { disukai: boolean; jumlah_like: number } }>(
      `/api/v1/works/${props.workId}/like`, { method: 'POST' })
    disukai.value = r.data.disukai
    jumlahLike.value = r.data.jumlah_like
  } catch {
    disukai.value = sebelum.disukai
    jumlahLike.value = sebelum.jumlah
  } finally {
    memprosesLike.value = false
  }
}

async function kirimKomentar() {
  const isi = isiBaru.value.trim()
  if (!isi || mengirim.value) return
  pesanError.value = ''
  mengirim.value = true
  try {
    const r = await $fetch<{ data: { komentar: any } }>(
      `/api/v1/works/${props.workId}/komentar`, { method: 'POST', body: { isi } })
    // Komentar terbaru di atas (urutan server: terbaru dulu).
    komentar.value = [r.data.komentar, ...komentar.value]
    isiBaru.value = ''
  } catch (e: any) {
    pesanError.value = e?.data?.message || e?.message || 'Gagal mengirim komentar.'
  } finally {
    mengirim.value = false
  }
}

async function hapusKomentar(komentarId: string) {
  if (menghapusId.value) return
  menghapusId.value = komentarId
  try {
    await $fetch(`/api/v1/works/${props.workId}/komentar?komentar_id=${komentarId}`, { method: 'DELETE' })
    komentar.value = komentar.value.filter(k => k.id !== komentarId)
  } catch {
    // Gagal hapus: biarkan komentar tetap tampil (tidak ada pesan kasar).
  } finally {
    menghapusId.value = ''
  }
}

function formatTgl(s: string) {
  try { return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) } catch { return '' }
}
</script>
