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
const MAKS = 280

const props = defineProps<{ workId: string }>()

const tersedia = ref(false)
const jumlahLike = ref(0)
const disukai = ref(false)
const komentar = ref<any[]>([])
const isiBaru = ref('')
const memprosesLike = ref(false)
const mengirim = ref(false)
const menghapusId = ref('')
const pesanError = ref('')

onMounted(async () => {
  try {
    const r = await $fetch<{ data: any }>(`/api/v1/works/${props.workId}/interaksi`)
    if (!r.data?.tersedia) return
    tersedia.value = true
    jumlahLike.value = r.data.jumlah_like || 0
    disukai.value = !!r.data.disukai
    komentar.value = r.data.komentar || []
  } catch {
    // Gagal memuat interaksi (mis. karya tidak valid lagi): sembunyikan
    // saja bagian interaksi, kartu karya tetap tampil.
    tersedia.value = false
  }
})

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
