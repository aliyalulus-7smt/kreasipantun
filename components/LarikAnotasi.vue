<template>
  <div>
    <p class="font-display font-semibold" :class="kelasTeks">
      <template v-for="(s, i) in segmen" :key="i">
        <del v-if="s.jenis === 'coret'" class="text-rose-600 decoration-rose-500 decoration-2">{{ s.teks }}</del>
        <mark v-else-if="s.jenis === 'sorot'" class="bg-emerald-100 text-emerald-700 rounded px-0.5">{{ s.teks }}</mark>
        <template v-else>{{ s.teks }}</template>
      </template>
    </p>
    <p v-for="a in komentarTampil" :key="`${a.baris}-${a.awal}`" class="text-xs italic text-slate-400 mt-0.5">
      {{ a.jenis === 'coret' ? '✂️' : '🖍️' }} "{{ a.kata }}" — {{ a.komentar }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { segmenLarik, type AnotasiGuru } from '~/utils/anotasi'

// Render satu larik pantun dengan anotasi guru per kata (dipakai galeri
// siswa/KartuKarya dan halaman nilai guru — render yang sama).
// Teks asli TIDAK pernah diubah: anotasi hanya membungkus kata dengan
// <del> (coret, merah) atau <mark> (sorot, hijau). Komentar anotasi
// tampil kecil miring abu-abu di bawah larik yang bersangkutan.
const props = defineProps<{
  larik: string
  anotasi: AnotasiGuru[] | null | undefined
  baris: number
  kelasTeks?: string
}>()

const segmen = computed(() => segmenLarik(props.larik || '', props.anotasi ?? [], props.baris))

const komentarTampil = computed(() =>
  (props.anotasi ?? []).filter(a => a && a.baris === props.baris && (a.komentar || '').trim()),
)
</script>
