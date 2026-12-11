<!-- Eksplorasi revisi: 4 MISI per fenomena, dikerjakan berurutan.
     Kunci jawaban disembunyikan sampai siswa mencoba (hasil tampil setelah
     Periksa / setelah penyelesaian). Setiap pemeriksaan/penyelesaian yang
     belum semua benar menandai "pernah salah" (penentu gerbang Ekspresikan).
     Misi selesai hanya bila semua jawaban benar — salah bisa diperbaiki
     sampai benar, seperti perilaku v2.
     Tampilan: tiap misi punya warna + emoji sendiri (GAYA_MISI di
     utils/fenomena-ui.ts, konsisten di semua fenomena); kartu judul memakai
     gradasi warna fenomena (GAYA_FENOMENA) sebagai aksen dasar. UI saja —
     logika misi/penilaian tidak berubah. -->
<template>
  <div class="space-y-5">
    <!-- Navigasi misi -->
    <div class="flex gap-2 justify-center flex-wrap">
      <button v-for="(m, i) in misi" :key="i" @click="bukaMisi(i)" :disabled="!bisaBuka(i)"
        :class="['pill !px-4 !py-2 border-2 transition text-sm',
          i === misiAktif ? gayaMisiIdx(i).aktif :
          misiSelesai[i] ? gayaMisiIdx(i).selesai :
          bisaBuka(i) ? 'bg-white border-slate-200 ' + gayaMisiIdx(i).hoverBorder : 'bg-slate-100 border-slate-200 text-slate-400']">
        {{ gayaMisiIdx(i).emoji }} {{ misiSelesai[i] ? '✓ ' : '' }}Misi {{ i + 1 }}
      </button>
    </div>

    <div v-if="misiAktifData" class="card !rounded-2xl p-5 border-2 bg-gradient-to-br" :class="gayaFenomena.tile">
      <div class="h-1.5 rounded-full mb-3" :class="gayaMisi.bar" />
      <div class="flex items-start gap-3">
        <span class="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm" :class="gayaMisi.cincin">{{ gayaMisi.emoji }}</span>
        <div class="min-w-0">
          <p class="font-display font-bold text-slate-700">{{ misiAktifData.judul }}</p>
          <p class="text-xs font-bold mt-0.5" :class="gayaMisi.teks">Misi {{ misiAktif + 1 }} dari 4 • {{ fenomena?.icon }} {{ fenomena?.nama }}</p>
          <p v-if="misiAktifData.instruksi" class="text-sm font-semibold text-slate-500 mt-1">{{ misiAktifData.instruksi }}</p>
        </div>
      </div>
    </div>

    <!-- ══════════ BENAR-SALAH / KUIS / PILIH-TINDAKAN ══════════ -->
    <template v-if="tipeAktif === 'benar-salah' || tipeAktif === 'kuis' || tipeAktif === 'pilih-tindakan'">
      <div v-for="(s, si) in soalAktif" :key="si" class="card !rounded-2xl p-4">
        <div class="h-1.5 rounded-full mb-3" :class="gayaMisi.bar" />
        <p class="font-semibold text-slate-700 text-sm mb-3"><span class="inline-flex w-6 h-6 rounded-full items-center justify-center font-display font-bold text-xs mr-1.5 align-middle" :class="gayaMisi.badge">{{ si + 1 }}</span>{{ s.teks }}</p>
        <div :class="tipeAktif === 'benar-salah' ? 'flex gap-2' : 'space-y-2'">
          <button v-for="(p, pi) in pilihanSoal(s)" :key="pi" @click="jawab(si, pi)" :disabled="terkunciItem(si)"
            :class="kelasPilihan(si, pi, p)">
            <span v-if="tipeAktif !== 'benar-salah'" class="w-6 h-6 rounded-full bg-con text-primary font-display font-bold text-xs flex items-center justify-center shrink-0">{{ ['a', 'b', 'c', 'd'][pi] }}</span>
            <span>{{ p }}</span>
          </button>
        </div>
        <div v-if="hasilItem(si) !== null" :class="['mt-3 rounded-xl p-3 text-sm font-semibold', hasilItem(si) ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800']">
          <p>{{ hasilItem(si) ? '✅ Jawabanmu benar!' : '❌ Masih kurang tepat — coba lagi ya.' }}</p>
          <p v-if="semuaMisiSelesai && s.penjelasan" class="mt-1 font-medium">💡 {{ s.penjelasan }}</p>
          <p v-if="!hasilItem(si)" class="mt-1 font-medium">Silakan perbaiki jawaban ini, lalu periksa lagi ya.</p>
        </div>
      </div>
      <button v-if="bisaPeriksa" class="btn-primary w-full" @click="periksa">🔍 Periksa Jawaban</button>
      <p v-if="st.diPeriksa && !semuaTerbukti" class="text-center text-amber-600 font-bold text-sm">Masih ada jawaban yang belum tepat — perbaiki yang ditandai merah, lalu periksa lagi.</p>
    </template>

    <!-- ══════════ PILAH ══════════ -->
    <template v-if="tipeAktif === 'pilah'">
      <p class="text-center text-sm font-bold text-slate-500">Ketuk satu wadah untuk memilihnya, lalu ketuk barang untuk memasukkannya.</p>
      <div class="grid grid-cols-2 gap-3 items-start">
        <div v-for="k in misiAktifData.data.kelompok" :key="k" @click="st.kelompokAktif = k"
          :class="['rounded-2xl border-2 p-3 transition cursor-pointer', st.kelompokAktif === k ? gayaMisi.dipilih : 'border-slate-200 bg-white']">
          <p class="text-center font-bold text-sm text-slate-700">{{ k }}</p>
          <p class="text-[11px] font-bold text-slate-500 text-center">{{ isiKelompok(k).length }} item di dalam</p>
          <div v-if="isiKelompok(k).length" class="mt-2 space-y-1.5">
            <button v-for="entri in isiKelompok(k)" :key="entri[0]" @click.stop="keluarkan(Number(entri[0]))"
              class="w-full text-left rounded-lg bg-white border px-2.5 py-2 text-sm font-semibold text-slate-700 flex items-center justify-between gap-2">
              <span>{{ itemTeks(Number(entri[0])) }}</span><span class="text-slate-400 font-bold">✕</span>
            </button>
          </div>
          <p v-else class="mt-2 text-xs font-semibold text-slate-400 text-center">Masih kosong</p>
        </div>
      </div>
      <div class="flex flex-wrap gap-2 justify-center">
        <button v-for="(it, i) in sisaPilah" :key="i" @click="tempatkan(i)"
          :class="['pill !px-4 !py-2 bg-white border-2 transition text-sm', gayaMisi.hoverBorder]">{{ it.teks }}</button>
      </div>
      <p v-if="!st.kelompokAktif && sisaPilah.length" class="text-center text-xs font-bold text-amber-600">Pilih dulu wadahnya, ya 👆</p>
      <p v-if="!sisaPilah.length" class="text-center font-bold text-sm" :class="pilahBenar ? 'text-emerald-600' : 'text-amber-600'">
        {{ pilahBenar ? '🎉 Semua benar!' : '⚠️ Ada yang kurang tepat, coba periksa lagi.' }}
      </p>
      <button v-if="!sisaPilah.length && !pilahBenar" class="btn-soft w-full" @click="ulangiPilah">🔄 Ulangi</button>
    </template>

    <!-- ══════════ SUSUN LARIK ══════════ -->
    <template v-if="tipeAktif === 'susun-larik'">
      <p class="text-sm font-bold text-slate-500">Ketuk baris sesuai urutan yang benar:</p>
      <div class="space-y-2">
        <div v-for="(b, i) in st.urutan" :key="i" class="card !rounded-2xl p-3.5 flex items-center gap-3">
          <span class="w-7 h-7 rounded-full font-bold text-sm flex items-center justify-center" :class="gayaMisi.badge">{{ i + 1 }}</span>
          <p class="font-display font-semibold text-slate-700">{{ b }}</p>
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        <button v-for="(b, i) in sisaAcak" :key="i" @click="pilihLarik(i)"
          :class="['pill !px-4 !py-2 bg-white border-2 transition text-sm', gayaMisi.hoverBorder]">{{ b }}</button>
      </div>
      <button v-if="st.urutan.length" class="btn-soft w-full" @click="batalLarik">↩️ Batalkan terakhir</button>
      <p v-if="hasilSusun !== null" class="text-center font-bold" :class="hasilSusun ? 'text-emerald-600' : 'text-rose-500'">
        {{ hasilSusun ? '🎉 Urutan benar!' : '❌ Belum tepat, coba lagi.' }}
      </p>
      <button v-if="hasilSusun === false" class="btn-soft w-full" @click="ulangiSusun">🔄 Ulangi</button>
    </template>

    <!-- ══════════ PASANG RIMA (pasangan) ══════════ -->
    <!-- Tarik garis (2 Des 2026): seret dari satu kata ke pasangannya di
         sisi seberang — garisnya terlihat selama menyeret dan menetap
         untuk pasangan yang terikat. Ketuk dua kata (cara lama) tetap
         berfungsi sebagai cadangan. -->
    <template v-if="tipeAktif === 'pasang-rima'">
      <p class="text-sm font-bold text-slate-500">Tarik garis dari kata di kiri ke pasangannya di kanan.</p>
      <div ref="pasangWrap" class="relative">
        <div class="grid grid-cols-2 gap-x-8 gap-y-2 relative">
          <div class="space-y-2">
            <button v-for="k in kolomKiri" :key="'k' + k"
              :ref="(el) => { pasangBtn('kiri', k, el) }"
              data-sisi="kiri" :data-kata="k"
              class="touch-none select-none"
              @click="klikPasang('kiri', k)"
              @pointerdown="mulaiSeret($event, 'kiri', k)"
              @pointermove="gerakSeret($event)"
              @pointerup="lepasSeret($event)"
              @pointercancel="batalSeret"
              :class="['w-full rounded-xl px-3 py-2.5 border-2 text-sm font-bold transition', kelasPasang('kiri', k)]">{{ k }}</button>
          </div>
          <div class="space-y-2">
            <button v-for="k in kolomKanan" :key="'n' + k"
              :ref="(el) => { pasangBtn('kanan', k, el) }"
              data-sisi="kanan" :data-kata="k"
              class="touch-none select-none"
              @click="klikPasang('kanan', k)"
              @pointerdown="mulaiSeret($event, 'kanan', k)"
              @pointermove="gerakSeret($event)"
              @pointerup="lepasSeret($event)"
              @pointercancel="batalSeret"
              :class="['w-full rounded-xl px-3 py-2.5 border-2 text-sm font-bold transition', kelasPasang('kanan', k)]">{{ k }}</button>
          </div>
        </div>
        <svg class="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          <line v-for="g in garisPasang" :key="g.kiri" :x1="g.x1" :y1="g.y1" :x2="g.x2" :y2="g.y2" stroke="#4d7c0f" stroke-width="3" stroke-linecap="round" />
          <line v-if="garisSeret" :x1="garisSeret.x1" :y1="garisSeret.y1" :x2="garisSeret.x2" :y2="garisSeret.y2" stroke="#3f6212" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 4" opacity="0.8" />
        </svg>
      </div>
      <p class="text-center text-sm font-bold text-slate-400">{{ jumlahPasang }} dari {{ (misiAktifData.data.pasangan || []).length }} pasangan terikat</p>
      <button v-if="semuaTerpasang && !misiSelesai[misiAktif]" class="btn-primary w-full" @click="periksaPasang">🔍 Periksa Pasangan</button>
      <p v-if="st.diPeriksa && !pasangBenar" class="text-center font-bold text-sm text-rose-500">Ada pasangan yang belum tepat — pasangan yang salah sudah dilepas, pasangkan lagi ya.</p>
    </template>

    <!-- ══════════ PASANG RIMA BERKELOMPOK ══════════ -->
    <template v-if="tipeAktif === 'pasang-rima-kelompok'">
      <div class="card !rounded-2xl p-4 text-center">
        <p class="text-xs font-bold text-slate-400">KATA UTAMA</p>
        <p class="font-display font-extrabold text-2xl text-slate-800">{{ misiAktifData.data.utama }}</p>
      </div>
      <div class="flex flex-wrap gap-2 justify-center">
        <button v-for="k in kataKelompokAcak" :key="k" @click="toggleKelompok(k)"
          :class="['pill !px-4 !py-2 border-2 transition text-sm',
            st.diPeriksa && st.dipilih.includes(k)
              ? (benarKataKelompok(k) ? '!bg-emerald-100 !border-emerald-400' : '!bg-rose-100 !border-rose-400')
              : (st.dipilih.includes(k) ? gayaMisi.dipilih : 'bg-white ' + gayaMisi.hoverBorder)]">{{ k }}</button>
      </div>
      <button v-if="st.dipilih.length && !misiSelesai[misiAktif]" class="btn-primary w-full" @click="periksaKelompok">🔍 Periksa Pilihan</button>
      <p v-if="st.diPeriksa && !kelompokBenar" class="text-center font-bold text-sm text-rose-500">Belum tepat — perbaiki pilihanmu, lalu periksa lagi.</p>
    </template>

    <!-- ══════════ HITUNG SUKU KATA ══════════ -->
    <template v-if="tipeAktif === 'hitung-suku-kata'">
      <div v-for="(l, i) in misiAktifData.data.larik" :key="i" class="card !rounded-2xl p-4">
        <p class="font-display font-semibold text-slate-700 mb-2">{{ l.teks }}</p>
        <div class="flex items-center gap-2 flex-wrap">
          <button :disabled="st.terbukti.includes(i)" :class="['pill !px-4 !py-2 bg-white border-2 transition text-sm font-bold disabled:opacity-50', gayaMisi.hoverBorder]" @click="tepuk(i)">👏 Tepuk</button>
          <span class="bg-conlow rounded-xl px-3 py-2.5 font-semibold text-ink text-center min-w-14">{{ st.hitungan[i] ?? 0 }}</span>
          <span class="text-sm font-bold text-slate-500">suku kata</span>
          <span v-if="st.dicek" class="text-sm font-bold" :class="Number(st.hitungan[i]) === l.kunci ? 'text-emerald-600' : 'text-rose-500'">
            {{ Number(st.hitungan[i]) === l.kunci ? '✓ Benar' : '✗ Belum tepat' }}
          </span>
        </div>
        <p v-if="semuaMisiSelesai && st.terbukti.includes(i) && l.pecah" class="mt-2 text-xs font-bold text-emerald-600">Pecahan: {{ l.pecah }} = {{ l.kunci }} suku kata ✓</p>
      </div>
      <button v-if="!st.dicek" class="btn-soft w-full" @click="cekHitung">🔍 Cek Jawaban</button>
      <button v-if="st.dicek && !hitungBenar" class="btn-soft w-full" @click="ulangiHitung">🔄 Ulangi</button>
    </template>

    <!-- ══════════ KELOMPOK SUKU KATA ══════════ -->
    <template v-if="tipeAktif === 'kelompok-suku-kata'">
      <p class="text-center text-sm font-bold text-slate-500">Ketuk satu keranjang untuk memilihnya, lalu ketuk baris untuk memasukkannya.</p>
      <div class="grid grid-cols-2 gap-3 items-start" :class="misiAktifData.data.keranjang.length > 2 ? 'sm:grid-cols-3' : ''">
        <div v-for="k in misiAktifData.data.keranjang" :key="k" @click="st.kelompokAktif = k"
          :class="['rounded-2xl border-2 p-3 transition cursor-pointer', st.kelompokAktif === k ? gayaMisi.dipilih : 'border-slate-200 bg-white']">
          <p class="text-center font-bold text-sm text-slate-700">🧺 {{ k }}</p>
          <p class="text-[11px] font-bold text-slate-500 text-center">{{ isiKeranjang(k).length }} baris di dalam</p>
          <div v-if="isiKeranjang(k).length" class="mt-2 space-y-1.5">
            <button v-for="entri in isiKeranjang(k)" :key="entri[0]" @click.stop="keluarkanKeranjang(Number(entri[0]))"
              class="w-full text-left rounded-lg bg-white border px-2.5 py-2 text-sm font-semibold text-slate-700 flex items-center justify-between gap-2">
              <span>{{ barisKeranjang(Number(entri[0])) }}</span><span class="text-slate-400 font-bold">✕</span>
            </button>
          </div>
        </div>
      </div>
      <div class="flex flex-wrap gap-2 justify-center">
        <button v-for="(b, i) in sisaKeranjang" :key="i" @click="tempatkanKeranjang(i)"
          :class="['pill !px-4 !py-2 bg-white border-2 transition text-sm', gayaMisi.hoverBorder]">{{ b.teks }}</button>
      </div>
      <p v-if="!st.kelompokAktif && sisaKeranjang.length" class="text-center text-xs font-bold text-amber-600">Pilih dulu keranjangnya, ya 👆</p>
      <button v-if="!sisaKeranjang.length && !misiSelesai[misiAktif]" class="btn-primary w-full" @click="periksaKeranjang">🔍 Periksa Kelompok</button>
      <p v-if="st.diPeriksa && !keranjangBenar" class="text-center font-bold text-sm text-rose-500">Ada baris yang belum tepat kelompoknya — yang salah sudah dikeluarkan, kelompokkan lagi ya.</p>
    </template>

    <!-- ══════════ ISI RUMPANG ══════════ -->
    <template v-if="tipeAktif === 'isi-rumpang'">
      <div class="bg-amber-50 rounded-2xl p-4 space-y-1">
        <p v-for="(b, bi) in misiAktifData.data.pantun" :key="bi" class="font-display font-semibold text-slate-700">
          {{ tampilRumpang(b, bi) }}
        </p>
      </div>
      <div v-for="n in [1, 2]" :key="n" class="card !rounded-2xl p-4">
        <p class="text-sm font-bold text-slate-600 mb-2">Rumpang ({{ n }}):</p>
        <div class="flex flex-wrap gap-2">
          <button v-for="p in misiAktifData.data.pilihan" :key="p" @click="st.pilihan[n] = p"
            :class="['pill !px-4 !py-2 border-2 transition text-sm', st.pilihan[n] === p ? (st.diPeriksa ? (p === misiAktifData.data.kunci[n] ? '!bg-emerald-100 !border-emerald-400' : '!bg-rose-100 !border-rose-400') : gayaMisi.dipilih) : 'bg-white ' + gayaMisi.hoverBorder]">{{ p }}</button>
        </div>
      </div>
      <button v-if="st.pilihan[1] && st.pilihan[2] && !misiSelesai[misiAktif]" class="btn-primary w-full" @click="periksaRumpang">🔍 Periksa Jawaban</button>
      <div v-if="st.diPeriksa && !rumpangBenar" class="rounded-xl p-3 text-sm font-semibold bg-rose-50 text-rose-800">
        <p>Belum tepat — perbaiki pilihanmu, lalu periksa lagi.</p>
        <p v-if="semuaMisiSelesai && misiAktifData.data.alasan" class="mt-1 font-medium">💡 {{ misiAktifData.data.alasan.join(' ') }}</p>
      </div>
    </template>

    <!-- ══════════ PERBAIKI SUKU KATA ══════════ -->
    <template v-if="tipeAktif === 'perbaiki-suku-kata'">
      <div class="bg-amber-50 rounded-2xl p-4">
        <p class="font-display font-semibold text-slate-700">
          {{ tampilPerbaiki }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2 justify-center">
        <button v-for="p in misiAktifData.data.pilihan" :key="p" @click="st.pilihan = p"
          :class="['pill !px-4 !py-2 border-2 transition text-sm', st.pilihan === p ? (st.diPeriksa ? (p === misiAktifData.data.kunci ? '!bg-emerald-100 !border-emerald-400' : '!bg-rose-100 !border-rose-400') : gayaMisi.dipilih) : 'bg-white ' + gayaMisi.hoverBorder]">{{ p }}</button>
      </div>
      <button v-if="typeof st.pilihan === 'string' && st.pilihan && !misiSelesai[misiAktif]" class="btn-primary w-full" @click="periksaPerbaiki">🔍 Periksa Jawaban</button>
      <div v-if="st.diPeriksa && !perbaikiBenar" class="rounded-xl p-3 text-sm font-semibold bg-rose-50 text-rose-800">
        <p>Belum tepat — coba kata lain.</p>
        <p v-if="semuaMisiSelesai" class="mt-1 font-medium">💡 {{ misiAktifData.data.penjelasan }}</p>
      </div>
    </template>

    <!-- Misi selesai → lanjut -->
    <div v-if="misiSelesai[misiAktif] && misiAktif < 3" class="card !rounded-2xl p-4 bg-emerald-50 text-center">
      <p class="font-display font-bold text-emerald-700">🎉 Misi {{ misiAktif + 1 }} selesai!</p>
      <button class="btn-primary w-full mt-3" @click="bukaMisi(misiAktif + 1)">Lanjut ke Misi {{ misiAktif + 2 }} →</button>
    </div>

    <!-- Semua misi selesai → simpan -->
    <div v-if="semuaMisiSelesai" class="card !rounded-2xl p-4 bg-emerald-50 text-center">
      <p class="font-display font-bold text-emerald-700">🎉 Semua misi selesai!</p>
      <p class="text-sm font-semibold text-emerald-600 mt-1">Simpan jawabanmu untuk membuka tahap berikutnya.</p>
    </div>

    <!-- Kunci jawaban — baru tampil setelah SEMUA misi selesai. -->
    <div v-if="semuaMisiSelesai" class="card !rounded-2xl p-5">
      <p class="font-display font-bold text-slate-700">🔑 Kunci Jawaban</p>
      <p class="text-sm font-semibold text-slate-500">Bandingkan dengan jawabanmu, ya.</p>
      <div v-for="(m, i) in misi" :key="i" class="mt-4">
        <p class="font-bold text-sm text-slate-700">{{ m.judul }}</p>
        <ul class="mt-1 space-y-1">
          <li v-for="(k, ki) in kunciMisi(m)" :key="ki" class="text-sm font-semibold text-slate-600">• {{ k }}</li>
        </ul>
      </div>
    </div>
    <button v-if="tersimpan" class="btn-soft w-full" @click="tersimpan = false">✏️ Ubah Jawaban</button>
    <button v-if="semuaMisiSelesai && !tersimpan" class="btn-primary w-full" @click="simpan">💾 Simpan Jawaban</button>
    <p v-if="tersimpan" class="text-center text-emerald-600 font-bold text-sm">✓ Tersimpan</p>
  </div>
</template>

<script setup lang="ts">
import { FENOMENA } from '~/data/fenomena'
import { GAYA_FENOMENA, GAYA_MISI } from '~/utils/fenomena-ui'

const props = defineProps<{ fenomenaId: string; dataTersimpan?: Record<string, any> | null }>()
const emit = defineEmits(['selesai'])
const { antrekan } = useOutbox()
const { tandai } = usePernahSalah()

// Misi dari konten gabungan (override guru bila ada, fallback bawaan).
const { cariRevisiMerged } = useFenomena()
const revisi = computed(() => cariRevisiMerged(props.fenomenaId))
const misi = computed(() => revisi.value?.misi || [])
// Aksen dasar: warna + ikon fenomena; aksen misi: warna + emoji per misi
// (GAYA_MISI, indeks 0–3, sama di semua fenomena).
const fenomena = computed(() => FENOMENA.find(f => f.id === props.fenomenaId))
const gayaFenomena = computed(() => GAYA_FENOMENA[fenomena.value?.warna || 'emerald'] || GAYA_FENOMENA.emerald)
const misiAktif = ref(0)
const misiSelesai = ref<boolean[]>([false, false, false, false])
const tersimpan = ref(false)
const gayaMisi = computed(() => GAYA_MISI[misiAktif.value % 4])
const gayaMisiIdx = (i: number) => GAYA_MISI[i % 4]

function acak<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** State per misi (dipulihkan dari data tersimpan bila ada). */
function stateAwal(i: number): Record<string, any> {
  const saved = (props.dataTersimpan?.jawaban || {})[i] || {}
  const base: Record<string, any> = {
    jawaban: {}, diPeriksa: false, terbukti: [],
    penempatan: {}, kelompokAktif: '',
    urutan: [], dipakai: [], acakTampil: [],
    pasangan: {}, aktif: null,
    dipilih: [],
    hitungan: {}, dicek: false,
    pilihan: {},
  }
  const merged = { ...base, ...saved }
  // Acak tampil susun-larik: pakai tersimpan bila ada (agar indeks dipakai konsisten).
  if (i < misi.value.length && misi.value[i].tipe === 'susun-larik' && !merged.acakTampil.length) {
    merged.acakTampil = acak(misi.value[i].data.acak || [])
  }
  return merged
}
const stAll = ref<Record<number, any>>({})
for (let i = 0; i < 4; i++) stAll.value[i] = stateAwal(i)
if (Array.isArray(props.dataTersimpan?.misiSelesai)) {
  misiSelesai.value = misi.value.map((_, i) => !!props.dataTersimpan!.misiSelesai[i])
  tersimpan.value = !!props.dataTersimpan
  const pertamaBelum = misiSelesai.value.findIndex(v => !v)
  misiAktif.value = pertamaBelum >= 0 ? pertamaBelum : 0
}
const st = computed(() => stAll.value[misiAktif.value] || {})
const misiAktifData = computed(() => misi.value[misiAktif.value])
const tipeAktif = computed(() => misiAktifData.value?.tipe || '')
const bisaBuka = (i: number) => i === 0 || misiSelesai.value[i - 1] || misiSelesai.value[i]
function bukaMisi(i: number) { if (bisaBuka(i)) misiAktif.value = i }
const semuaMisiSelesai = computed(() => misiSelesai.value.every(Boolean))
function selesaikanMisi() {
  misiSelesai.value = misiSelesai.value.map((v, i) => (i === misiAktif.value ? true : v))
}

/* ── Benar-salah / kuis / pilih-tindakan ── */
const soalAktif = computed(() => {
  const d = misiAktifData.value?.data || {}
  if (tipeAktif.value === 'benar-salah') return d.pernyataan || []
  return d.soal || d.situasi || []
})
function pilihanSoal(s: any): any[] {
  if (tipeAktif.value === 'benar-salah') {
    const d = misiAktifData.value?.data || {}
    return [d.labelBenar || 'Benar', d.labelSalah || 'Salah']
  }
  return s.pilihan || []
}
function kunciSoal(s: any, si: number): any {
  if (tipeAktif.value === 'benar-salah') return s.benar
  return s.kunci
}
function nilaiJawaban(si: number): any {
  if (tipeAktif.value === 'benar-salah') return st.value.jawaban[si] === true ? 0 : st.value.jawaban[si] === false ? 1 : undefined
  return st.value.jawaban[si]
}
const bisaPeriksa = computed(() => !misiSelesai.value[misiAktif.value] && soalAktif.value.length > 0
  && Object.keys(st.value.jawaban || {}).length >= soalAktif.value.length
  && !(st.value.terbukti || []).length
    ? true
    : !misiSelesai.value[misiAktif.value] && soalAktif.value.length > 0
      && Object.keys(st.value.jawaban || {}).length >= soalAktif.value.length
      && (st.value.terbukti || []).length < soalAktif.value.length)
const semuaTerbukti = computed(() => soalAktif.value.length > 0 && (st.value.terbukti || []).length >= soalAktif.value.length)
function terkunciItem(si: number) { return misiSelesai.value[misiAktif.value] || (st.value.terbukti || []).includes(si) }
function hasilItem(si: number): boolean | null {
  if (!st.value.diPeriksa || st.value.jawaban[si] === undefined) return null
  return st.value.jawaban[si] === kunciSoal(soalAktif.value[si], si)
}
function teksKunci(s: any, si: number): string {
  if (tipeAktif.value === 'benar-salah') {
    const d = misiAktifData.value?.data || {}
    return s.benar ? (d.labelBenar || 'Benar') : (d.labelSalah || 'Salah')
  }
  const p = pilihanSoal(s)
  return `${['a', 'b', 'c', 'd'][s.kunci]}. ${p[s.kunci]}`
}

/**
 * Kunci jawaban satu misi, sebagai daftar teks — HANYA dipakai di
 * ringkasan akhir (semuaMisiSelesai). Selama misi berjalan kunci
 * disembunyikan, jadi fungsi ini tidak dipanggil dari template misi.
 */
function kunciMisi(m: any): string[] {
  const d = m?.data || {}
  const huruf = ['a', 'b', 'c', 'd']
  switch (m?.tipe) {
    case 'benar-salah': {
      const lb = d.labelBenar || 'Benar'
      const ls = d.labelSalah || 'Salah'
      const out: string[] = []
      ;(d.pernyataan || []).forEach((s: any, i: number) => {
        out.push(`${i + 1}. ${s.teks} — ${s.benar ? lb : ls}`)
        if (s.penjelasan) out.push(`💡 ${s.penjelasan}`)
      })
      return out
    }
    case 'kuis':
    case 'pilih-tindakan': {
      const soal = d.soal || d.situasi || []
      const out: string[] = []
      soal.forEach((s: any, i: number) => {
        out.push(`${i + 1}. ${s.teks} — ${huruf[s.kunci]}. ${(s.pilihan || [])[s.kunci]}`)
        if (s.penjelasan) out.push(`💡 ${s.penjelasan}`)
      })
      return out
    }
    case 'pilah': {
      return (d.kelompok || []).map((k: string) => `${k}: ${(d.item || []).filter((it: any) => it.kelompok === k).map((it: any) => it.teks).join(', ')}`)
    }
    case 'susun-larik': {
      return (d.benar || []).map((b: string, i: number) => `${i + 1}. ${b}`)
    }
    case 'pasang-rima': {
      return (d.pasangan || []).map((p: string[]) => `${p[0]} = ${p[1]}`)
    }
    case 'pasang-rima-kelompok': {
      return [`Kata utama: ${d.utama}`, `Kata yang berima: ${(d.kelompok || []).join(', ')}`]
    }
    case 'hitung-suku-kata': {
      return (d.larik || []).map((l: any) => `${l.teks} — ${l.kunci} suku kata${l.pecah ? ` (${l.pecah})` : ''}`)
    }
    case 'kelompok-suku-kata': {
      return (d.keranjang || []).map((k: string) => `${k}: ${(d.baris || []).filter((b: any) => b.kelompok === k).map((b: any) => b.teks).join(', ')}`)
    }
    case 'isi-rumpang': {
      const k = d.kunci || {}
      const out: string[] = [`Rumpang (1): ${k[1] || ''}`, `Rumpang (2): ${k[2] || ''}`]
      ;(d.alasan || []).forEach((a: string) => out.push(`💡 ${a}`))
      return out
    }
    case 'perbaiki-suku-kata': {
      const out: string[] = [`Kata yang tepat: ${d.kunci}`, `Baris yang benar: ${(d.baris || '').replace(d.kataTarget, d.kunci)}`]
      if (d.penjelasan) out.push(`💡 ${d.penjelasan}`)
      return out
    }
    default:
      return []
  }
}
function kelasPilihan(si: number, pi: number, _p: any) {
  const dasar = tipeAktif.value === 'benar-salah'
    ? 'pill !px-5 !py-2 border-2 transition text-sm'
    : 'w-full text-left rounded-xl px-4 py-2.5 border-2 transition text-sm bg-white flex items-center gap-2.5 font-semibold text-slate-700'
  const dipilih = st.value.jawaban[si] === (tipeAktif.value === 'benar-salah' ? pi === 0 : pi)
  // Kunci disembunyikan selama misi: hanya pilihan siswa yang ditandai
  // (benar = hijau, salah = merah); pilihan benar yang tidak dipilih
  // tidak disorot. Kunci lengkap tampil di akhir (lihat kunciMisi).
  if (st.value.diPeriksa && st.value.jawaban[si] !== undefined) {
    const kunci = kunciSoal(soalAktif.value[si], si)
    if (dipilih) return [dasar, st.value.jawaban[si] === kunci ? '!bg-emerald-100 !border-emerald-400' : '!bg-rose-100 !border-rose-400']
  }
  return [dasar, dipilih ? gayaMisi.value.dipilih : gayaMisi.value.hoverBorder]
}
function jawab(si: number, pi: number) {
  if (terkunciItem(si)) return
  const v = tipeAktif.value === 'benar-salah' ? pi === 0 : pi
  st.value.jawaban = { ...st.value.jawaban, [si]: v }
}
function periksa() {
  st.value.diPeriksa = true
  let adaSalah = false
  const terbukti: number[] = [...(st.value.terbukti || [])]
  soalAktif.value.forEach((s: any, i: number) => {
    if (st.value.jawaban[i] === kunciSoal(s, i)) { if (!terbukti.includes(i)) terbukti.push(i) }
    else adaSalah = true
  })
  st.value.terbukti = terbukti
  if (adaSalah) tandai(props.fenomenaId)
  if (terbukti.length >= soalAktif.value.length) selesaikanMisi()
}

/* ── Pilah ── */
const sisaPilah = computed(() => (misiAktifData.value?.data.item || []).filter((_: any, i: number) => !(i in (st.value.penempatan || {}))))
const pilahBenar = computed(() => (misiAktifData.value?.data.item || []).every((it: any, i: number) => st.value.penempatan[i] === it.kelompok))
function isiKelompok(k: string) { return Object.entries(st.value.penempatan || {}).filter(([_, v]) => v === k) }
function itemTeks(idx: number) { return misiAktifData.value?.data.item?.[idx]?.teks || '' }
function tempatkan(i: number) {
  if (!st.value.kelompokAktif) return
  const idxAsli = (misiAktifData.value?.data.item || []).map((_: any, x: number) => x).filter((x: number) => !(x in (st.value.penempatan || {})))[i]
  st.value.penempatan = { ...st.value.penempatan, [idxAsli]: st.value.kelompokAktif }
}
function keluarkan(idx: number) {
  const next = { ...st.value.penempatan }
  delete next[idx]
  st.value.penempatan = next
}
function ulangiPilah() { st.value.penempatan = {} }
// Penyelesaian pilah yang belum semua benar = "pernah salah".
watch(() => !sisaPilah.value.length && !pilahBenar.value && tipeAktif.value === 'pilah', (v) => {
  if (v) tandai(props.fenomenaId)
})
watch(() => !sisaPilah.value.length && pilahBenar.value && tipeAktif.value === 'pilah', (v) => {
  if (v) selesaikanMisi()
})

/* ── Susun larik ── */
const sisaAcak = computed(() => (st.value.acakTampil || []).filter((_: string, i: number) => !(st.value.dipakai || []).includes(i)))
const hasilSusun = computed(() => {
  const benar = misiAktifData.value?.data.benar || []
  if (!st.value.urutan.length) return null
  if (st.value.urutan.length < benar.length) return null
  return st.value.urutan.every((b: string, i: number) => b === benar[i])
})
function pilihLarik(i: number) {
  const idxAsli = (st.value.acakTampil || []).map((_: string, x: number) => x).filter((x: number) => !(st.value.dipakai || []).includes(x))[i]
  st.value.dipakai = [...(st.value.dipakai || []), idxAsli]
  st.value.urutan = [...(st.value.urutan || []), st.value.acakTampil[idxAsli]]
}
function batalLarik() { st.value.dipakai = (st.value.dipakai || []).slice(0, -1); st.value.urutan = (st.value.urutan || []).slice(0, -1) }
function ulangiSusun() { st.value.dipakai = []; st.value.urutan = [] }
watch(hasilSusun, (v) => {
  if (v === true) selesaikanMisi()
  else if (v === false) tandai(props.fenomenaId)
})

/* ── Pasang rima (pasangan) ── */
const petaPasang = computed(() => new Map<string, string>((misiAktifData.value?.data.pasangan || []).map((p: string[]) => [p[0], p[1]])))
const kolomKiri = computed(() => acakStabil('kiri'))
const kolomKanan = computed(() => acakStabil('kanan'))
const kolomAcak = ref<Record<string, string[]>>({})
function acakStabil(sisi: string): string[] {
  const key = `${misiAktif.value}-${sisi}`
  if (!kolomAcak.value[key]) {
    kolomAcak.value[key] = sisi === 'kiri' ? acak([...petaPasang.value.keys()]) : acak([...petaPasang.value.values()])
  }
  return kolomAcak.value[key]
}
const jumlahPasang = computed(() => Object.keys(st.value.pasangan || {}).length)
const semuaTerpasang = computed(() => petaPasang.value.size > 0 && jumlahPasang.value === petaPasang.value.size)
const pasangBenar = computed(() => semuaTerpasang.value && [...petaPasang.value.keys()].every(k => petaPasang.value.get(k) === st.value.pasangan[k]))
function kelasPasang(sisi: 'kiri' | 'kanan', kata: string) {
  const terikat = sisi === 'kiri' ? kata in (st.value.pasangan || {}) : Object.values(st.value.pasangan || {}).includes(kata)
  const aktif = st.value.aktif?.sisi === sisi && st.value.aktif?.kata === kata
  return [aktif ? gayaMisi.value.dipilih : terikat ? '!bg-lime-100 !border-lime-300' : 'bg-white ' + gayaMisi.value.hoverBorder]
}
function klikPasang(sisi: 'kiri' | 'kanan', kata: string) {
  // Klik yang mengikuti akhir sebuah seretan diabaikan — pasangannya
  // sudah dibuat oleh lepasSeret.
  if (abaikanKlik.value) { abaikanKlik.value = false; return }
  if (misiSelesai.value[misiAktif.value]) return
  const ada = sisi === 'kiri' ? st.value.pasangan[kata] : Object.keys(st.value.pasangan || {}).find(k => st.value.pasangan[k] === kata)
  if (!st.value.aktif) {
    if (ada !== undefined && ada !== false) {
      const next = { ...st.value.pasangan }
      if (sisi === 'kiri') delete next[kata]; else delete next[ada as string]
      st.value.pasangan = next
      perbaruiGaris()
      return
    }
    st.value.aktif = { sisi, kata }
    return
  }
  if (st.value.aktif.sisi === sisi) { st.value.aktif = st.value.aktif.kata === kata ? null : { sisi, kata }; return }
  const kiri = sisi === 'kiri' ? kata : st.value.aktif.kata
  const kanan = sisi === 'kanan' ? kata : st.value.aktif.kata
  pasangkan(kiri, kanan)
  perbaruiGaris()
}
/** Ikat satu pasangan kiri–kanan (dipakai klik maupun seret). */
function pasangkan(kiri: string, kanan: string) {
  const next = { ...st.value.pasangan }
  delete next[kiri]
  for (const k of Object.keys(next)) if (next[k] === kanan) delete next[k]
  next[kiri] = kanan
  st.value.pasangan = next
  st.value.aktif = null
}

/* ── Pasang rima: tarik garis (2 Des 2026) ──
   Seret dari satu kata ke pasangannya di sisi seberang. Garis seret
   mengikuti jari/kursor; begitu dilepas di atas kata seberang,
   pasangannya terikat dan garisnya menetap (di celah antar kolom).
   Ketuk dua kata (cara lama) tetap berfungsi sebagai cadangan. */
const pasangWrap = ref<HTMLElement | null>(null)
const pasangBtnEl = ref<Record<string, HTMLElement | null>>({})
function pasangBtn(sisi: 'kiri' | 'kanan', kata: string, el: any) {
  pasangBtnEl.value[`${sisi}:${kata}`] = el as HTMLElement | null
}
const garisPasang = ref<{ kiri: string; x1: number; y1: number; x2: number; y2: number }[]>([])
const garisSeret = ref<{ x1: number; y1: number; x2: number; y2: number } | null>(null)
const seret = ref<{ sisi: 'kiri' | 'kanan'; kata: string; x0: number; y0: number; bergerak: boolean } | null>(null)
const abaikanKlik = ref(false)
/** Titik tepi tombol yang menghadap kolom seberang (relatif ke wrap). */
function tengahTepi(sisi: 'kiri' | 'kanan', kata: string): { x: number; y: number } | null {
  const wrap = pasangWrap.value
  const el = pasangBtnEl.value[`${sisi}:${kata}`]
  if (!wrap || !el) return null
  const w = wrap.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return { x: sisi === 'kiri' ? r.right - w.left : r.left - w.left, y: r.top + r.height / 2 - w.top }
}
function perbaruiGaris() {
  if (!pasangWrap.value) { garisPasang.value = []; return }
  const daftar: { kiri: string; x1: number; y1: number; x2: number; y2: number }[] = []
  for (const [kiri, kanan] of Object.entries(st.value.pasangan || {})) {
    const a = tengahTepi('kiri', kiri)
    const b = tengahTepi('kanan', kanan as string)
    if (a && b) daftar.push({ kiri, x1: a.x, y1: a.y, x2: b.x, y2: b.y })
  }
  garisPasang.value = daftar
}
function mulaiSeret(e: PointerEvent, sisi: 'kiri' | 'kanan', kata: string) {
  if (misiSelesai.value[misiAktif.value]) return
  seret.value = { sisi, kata, x0: e.clientX, y0: e.clientY, bergerak: false }
  try { (e.currentTarget as Element).setPointerCapture(e.pointerId) } catch {}
}
function gerakSeret(e: PointerEvent) {
  const s = seret.value
  if (!s) return
  const wrap = pasangWrap.value
  if (!wrap) return
  if (!s.bergerak && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 8) return
  if (!s.bergerak) {
    s.bergerak = true
    // Angkat pasangan lama kata ini (bila ada) agar bisa dipindah.
    const ada = s.sisi === 'kiri' ? st.value.pasangan[s.kata] : Object.keys(st.value.pasangan || {}).find(k => st.value.pasangan[k] === s.kata)
    if (ada !== undefined && ada !== false) {
      const next = { ...st.value.pasangan }
      if (s.sisi === 'kiri') delete next[s.kata]; else delete next[ada as string]
      st.value.pasangan = next
    }
    st.value.aktif = { sisi: s.sisi, kata: s.kata }
  }
  const awal = tengahTepi(s.sisi, s.kata)
  if (!awal) return
  const w = wrap.getBoundingClientRect()
  const x = Math.min(Math.max(e.clientX - w.left, 0), w.width)
  const y = Math.min(Math.max(e.clientY - w.top, 0), w.height)
  garisSeret.value = { x1: awal.x, y1: awal.y, x2: x, y2: y }
}
function lepasSeret(e: PointerEvent) {
  const s = seret.value
  seret.value = null
  if (!s || !s.bergerak) { garisSeret.value = null; return }
  garisSeret.value = null
  st.value.aktif = null
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-kata]') as HTMLElement | null
  if (!el || el.dataset.sisi === s.sisi) { perbaruiGaris(); return }
  abaikanKlik.value = true
  if (s.sisi === 'kiri') pasangkan(s.kata, el.dataset.kata as string)
  else pasangkan(el.dataset.kata as string, s.kata)
  perbaruiGaris()
}
function batalSeret() {
  seret.value = null
  garisSeret.value = null
  st.value.aktif = null
}
watch(() => st.value.pasangan, () => { nextTick(perbaruiGaris) }, { deep: true })
watch([kolomKiri, kolomKanan, misiAktif], () => { nextTick(perbaruiGaris) })
onMounted(() => {
  nextTick(perbaruiGaris)
  if (typeof ResizeObserver !== 'undefined' && pasangWrap.value) {
    const ro = new ResizeObserver(() => perbaruiGaris())
    ro.observe(pasangWrap.value)
    onUnmounted(() => ro.disconnect())
  }
})
function periksaPasang() {
  st.value.diPeriksa = true
  if (pasangBenar.value) { selesaikanMisi(); return }
  tandai(props.fenomenaId)
  const next: Record<string, string> = {}
  for (const k of Object.keys(st.value.pasangan || {})) if (petaPasang.value.get(k) === st.value.pasangan[k]) next[k] = st.value.pasangan[k]
  st.value.pasangan = next
}

/* ── Pasang rima berkelompok ── */
const kataKelompokAcak = computed(() => {
  const d = misiAktifData.value?.data || {}
  const key = `${misiAktif.value}-kel`
  if (!kolomAcak.value[key]) kolomAcak.value[key] = acak([...(d.kelompok || []), ...(d.pengecoh || [])])
  return kolomAcak.value[key]
})
function benarKataKelompok(k: string) { return (misiAktifData.value?.data.kelompok || []).includes(k) }
const kelompokBenar = computed(() => {
  const d = misiAktifData.value?.data || {}
  const dipilih: string[] = st.value.dipilih || []
  return dipilih.length === (d.kelompok || []).length && (d.kelompok || []).every((k: string) => dipilih.includes(k))
})
function toggleKelompok(k: string) {
  if (misiSelesai.value[misiAktif.value]) return
  st.value.dipilih = (st.value.dipilih || []).includes(k)
    ? (st.value.dipilih || []).filter((x: string) => x !== k)
    : [...(st.value.dipilih || []), k]
  st.value.diPeriksa = false
}
function periksaKelompok() {
  st.value.diPeriksa = true
  if (kelompokBenar.value) selesaikanMisi()
  else tandai(props.fenomenaId)
}

/* ── Hitung suku kata ── */
const hitungBenar = computed(() => (misiAktifData.value?.data.larik || []).every((l: any, i: number) => Number(st.value.hitungan[i]) === l.kunci))
function tepuk(i: number) {
  st.value.hitungan = { ...st.value.hitungan, [i]: (Number(st.value.hitungan[i]) || 0) + 1 }
}
function cekHitung() {
  st.value.dicek = true
  const terbukti: number[] = [...(st.value.terbukti || [])]
  let adaSalah = false
  ;(misiAktifData.value?.data.larik || []).forEach((l: any, i: number) => {
    if (Number(st.value.hitungan[i]) === l.kunci) { if (!terbukti.includes(i)) terbukti.push(i) }
    else adaSalah = true
  })
  st.value.terbukti = terbukti
  if (adaSalah) tandai(props.fenomenaId)
  if (terbukti.length >= (misiAktifData.value?.data.larik || []).length) selesaikanMisi()
}
function ulangiHitung() {
  const next: Record<number, number> = {}
  ;(st.value.terbukti || []).forEach((i: number) => { next[i] = st.value.hitungan[i] })
  st.value.hitungan = next
  st.value.dicek = false
}

/* ── Kelompok suku kata ── */
const sisaKeranjang = computed(() => (misiAktifData.value?.data.baris || []).filter((_: any, i: number) => !(i in (st.value.penempatan || {}))))
const keranjangBenar = computed(() => (misiAktifData.value?.data.baris || []).every((b: any, i: number) => st.value.penempatan[i] === b.kelompok))
function isiKeranjang(k: string) { return Object.entries(st.value.penempatan || {}).filter(([_, v]) => v === k) }
function barisKeranjang(idx: number) { return misiAktifData.value?.data.baris?.[idx]?.teks || '' }
function tempatkanKeranjang(i: number) {
  if (!st.value.kelompokAktif) return
  const idxAsli = (misiAktifData.value?.data.baris || []).map((_: any, x: number) => x).filter((x: number) => !(x in (st.value.penempatan || {})))[i]
  st.value.penempatan = { ...st.value.penempatan, [idxAsli]: st.value.kelompokAktif }
}
function keluarkanKeranjang(idx: number) {
  const next = { ...st.value.penempatan }
  delete next[idx]
  st.value.penempatan = next
}
function periksaKeranjang() {
  st.value.diPeriksa = true
  if (keranjangBenar.value) { selesaikanMisi(); return }
  tandai(props.fenomenaId)
  const next: Record<number, string> = {}
  ;(misiAktifData.value?.data.baris || []).forEach((b: any, i: number) => { if (st.value.penempatan[i] === b.kelompok) next[i] = b.kelompok })
  st.value.penempatan = next
}

/* ── Isi rumpang ── */
const rumpangBenar = computed(() => {
  const k = misiAktifData.value?.data.kunci || {}
  return st.value.pilihan[1] === k[1] && st.value.pilihan[2] === k[2]
})
function tampilRumpang(b: string, _bi: number) {
  return b.replace('(1) ________', st.value.pilihan[1] ? `(${st.value.pilihan[1]})` : '(1) ........')
    .replace('(2) ________', st.value.pilihan[2] ? `(${st.value.pilihan[2]})` : '(2) ........')
}
function periksaRumpang() {
  st.value.diPeriksa = true
  if (rumpangBenar.value) selesaikanMisi()
  else tandai(props.fenomenaId)
}

/* ── Perbaiki suku kata ── */
const perbaikiBenar = computed(() => st.value.pilihan === misiAktifData.value?.data.kunci)
const tampilPerbaiki = computed(() => {
  const d = misiAktifData.value?.data || {}
  if (!d.baris) return ''
  if (typeof st.value.pilihan !== 'string' || !st.value.pilihan) return d.baris
  return d.baris.replace(d.kataTarget, st.value.pilihan)
})
function periksaPerbaiki() {
  st.value.diPeriksa = true
  if (perbaikiBenar.value) selesaikanMisi()
  else tandai(props.fenomenaId)
}

/* ── Simpan ── */
function simpan() {
  const { pernahSalah, tetapkan } = usePernahSalah()
  const flag = pernahSalah(props.fenomenaId)
  const finalFlag = flag === null ? false : flag
  // Tulis penanda akhir ke perangkat: tanpa ini gerbang Ekspresikan
  // tidak pernah melihat `false`, sehingga lencana tidak pernah keluar.
  tetapkan(props.fenomenaId, finalFlag)
  antrekan({
    phenomenon_id: props.fenomenaId, stage_id: 'eksplorasi', content_version: 'v2-revisi', base_version: 0,
    response_payload: {
      misiSelesai: misiSelesai.value,
      pernahSalah: finalFlag,
      jawaban: stAll.value,
    },
    context: { activity_id: `${props.fenomenaId}-eksplorasi`, activity_version: 'v2-revisi' },
  })
  tersimpan.value = true
  emit('selesai')
}
</script>
