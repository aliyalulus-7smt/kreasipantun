<!-- Kartu Suplemen Materi Pantun — 3 bagian, sama untuk semua fenomena.
     Dipakai di Ruang Refleksi dan Ruang Apresiasi (tahap Ekspresikan). -->
<template>
  <div class="card !rounded-2xl p-5">
    <p class="font-display font-bold text-slate-700 mb-1">📜 Kartu Suplemen: Materi Pantun</p>
    <p class="text-sm font-semibold text-slate-500 mb-4">Materi pantun lengkap sebagai pedoman — ketuk judul bagian untuk membuka.</p>
    <div class="space-y-2">
      <div v-for="b in SUPLEMEN" :key="b.nomor" class="rounded-xl border border-slate-200 overflow-hidden">
        <button class="w-full flex items-center justify-between gap-2 bg-amber-50/70 px-4 py-3 text-left" @click="buka = buka === b.nomor ? 0 : b.nomor">
          <span class="font-bold text-slate-700 text-sm">{{ b.nomor }}. {{ b.judul }}</span>
          <span class="text-slate-400 font-bold">{{ buka === b.nomor ? '▲' : '▼' }}</span>
        </button>
        <div v-if="buka === b.nomor" class="px-4 py-3 space-y-2 bg-white">
          <p v-for="(p, i) in b.isi" :key="i" class="text-sm font-semibold text-slate-600 leading-relaxed">{{ p }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SUPLEMEN } from '~/data/suplemen'

const buka = ref(1)
</script>
