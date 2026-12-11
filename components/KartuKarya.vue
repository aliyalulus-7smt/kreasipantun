<template>
  <article class="kp-card p-4">
    <div class="flex items-start gap-3">
      <img v-if="fenomenaDari(karya.phenomenon_id)?.ilustrasi" :src="fenomenaDari(karya.phenomenon_id)?.ilustrasi" :alt="namaFenomena(karya.phenomenon_id)"
        class="w-16 h-16 rounded-2xl object-contain bg-conlow p-1.5 shrink-0" />
      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2">
          <p class="font-display font-extrabold text-ink leading-tight">{{ karya.judul || namaFenomena(karya.phenomenon_id) }}</p>
          <p v-if="karya.judul" class="text-[11px] font-bold text-slate-400">{{ namaFenomena(karya.phenomenon_id) }}</p>
          <span class="text-[11px] font-bold text-slate-400 shrink-0">{{ formatTgl(karya.created_at) }}</span>
        </div>
        <p v-if="tampilPenulis" class="text-xs font-bold text-slate-500 mt-1 truncate">
          ✍️ {{ karya.users?.nama_lengkap || '—' }}
          <span v-if="karya.kelas" class="text-slate-400">• {{ karya.kelas }}</span>
        </p>
        <div class="flex flex-wrap gap-1.5 mt-1.5">
          <span v-if="karya.is_final" class="pill bg-emerald-100 text-emerald-700 !px-2.5 !py-0.5 text-[11px]">✓ Final</span>
          <span v-if="karya.milik_saya" class="pill bg-lime-100 text-lime-800 !px-2.5 !py-0.5 text-[11px]">★ Karya kamu</span>
        </div>
      </div>
    </div>
    <div class="bg-conlow rounded-xl p-4 mt-3 space-y-1">
      <LarikAnotasi v-for="i in 4" :key="i" :larik="karya['larik' + i] || ''" :anotasi="karya.anotasi_guru ?? []" :baris="i"
        :kelas-teks="i <= 2 ? 'italic text-slate-600' : 'font-bold text-primary'" />
    </div>
    <InteraksiKarya :work-id="karya.id" />
  </article>
</template>

<script setup lang="ts">
import { FENOMENA } from '~/data/fenomena'
import InteraksiKarya from '~/components/InteraksiKarya.vue'
import LarikAnotasi from '~/components/LarikAnotasi.vue'

defineProps<{ karya: any; tampilPenulis?: boolean }>()

function namaFenomena(id: string) { return FENOMENA.find(f => f.id === id)?.nama || id }
function fenomenaDari(id: string) { return FENOMENA.find(f => f.id === id) }
function formatTgl(s: string) {
  try { return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) } catch { return '' }
}
</script>
