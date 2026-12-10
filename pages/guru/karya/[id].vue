<template>
  <div>
    <NuxtLink to="/guru" class="inline-block mb-5 text-sm font-bold text-slate-400 hover:text-primary transition">
      ← Kembali ke Dashboard
    </NuxtLink>

    <div v-if="memuat" class="card p-6 max-w-xl mx-auto space-y-3">
      <SkeletonBlock height="1.5rem" width="50%" />
      <SkeletonBlock height="1rem" />
      <SkeletonBlock height="1rem" />
      <SkeletonBlock height="1rem" width="85%" />
      <SkeletonBlock height="1rem" width="70%" />
      <div class="flex gap-2 pt-2">
        <SkeletonBlock height="1.5rem" width="5rem" borderRadius="9999px" />
        <SkeletonBlock height="1.5rem" width="7rem" borderRadius="9999px" />
      </div>
    </div>

    <div v-else-if="!karya" class="card p-10 text-center max-w-xl mx-auto">
      <div class="text-6xl mb-3">🔍</div>
      <p class="font-display font-bold text-lg text-slate-700">Karya tidak ditemukan</p>
      <p class="text-sm font-semibold text-slate-500 mt-1">ID karya tidak valid atau sudah dihapus.</p>
    </div>

    <div v-else class="max-w-3xl mx-auto space-y-5">
      <!-- Kepala -->
      <div class="text-center">
        <span class="pill bg-emerald-100 text-emerald-700">
          🌟 KREASI PANTUN
        </span>
        <h1 class="page-title mt-2">Detail Karya 📜</h1>
      </div>

      <!-- Identitas siswa -->
      <div class="card p-5 md:p-6">
        <p class="font-display font-bold text-slate-700 mb-3">🧑‍🎓 Identitas Siswa</p>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          <div><p class="text-xs font-bold text-slate-400">NAMA</p><p class="font-bold text-slate-700">{{ karya.siswa?.nama_lengkap ?? '—' }}</p></div>
          <div><p class="text-xs font-bold text-slate-400">KELAS</p><p class="font-bold text-slate-700">{{ karya.siswa?.kelas || '—' }}</p></div>
          <div><p class="text-xs font-bold text-slate-400">TANGGAL</p><p class="font-bold text-slate-700">{{ formatTanggal(karya.created_at) }}</p></div>
        </div>
      </div>

      <!-- Isi pantun -->
      <div class="card p-6 md:p-8 relative overflow-hidden">
        <div class="absolute -top-6 -right-6 text-[90px] opacity-10 select-none">🌸</div>
        <div class="flex flex-wrap gap-2 mb-4">
          <span v-if="karya.fenomena?.nama" class="pill bg-violet-100 text-violet-700">🔍 {{ karya.fenomena.nama }}</span>
          <span v-if="karya.pola?.nama" class="pill bg-sky-100 text-sky-700">🎡 {{ karya.pola.nama }}</span>
        </div>
        <div class="space-y-1.5 relative">
          <LarikAnotasi v-for="i in 4" :key="i" :larik="larikKarya[i - 1]" :anotasi="karya.anotasi_guru ?? []" :baris="i"
            kelas-teks="text-xl md:text-2xl text-slate-700 italic leading-relaxed" />
        </div>
        <div v-if="(karya.rima_dipilih ?? []).length" class="mt-4">
          <p class="text-xs font-bold text-slate-400 mb-1.5">KATA RIMA YANG DIPAKAI</p>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="w in karya.rima_dipilih" :key="w" class="pill bg-emerald-50 text-emerald-700">{{ w }}</span>
          </div>
        </div>
      </div>

      <!-- Peta ide terakhir -->
      <div v-if="peta" class="card p-5 md:p-6">
        <p class="font-display font-bold text-slate-700 mb-3">🗺️ Peta Ide Terakhir <span class="text-xs font-bold text-slate-400">({{ formatTanggal(peta.created_at) }})</span></p>
        <div class="space-y-2 text-sm">
          <div class="bg-amber-50 rounded-xl p-3"><p class="text-xs font-bold text-amber-600">FENOMENA INI TENTANG APA?</p><p class="font-semibold text-slate-700 mt-0.5">{{ peta.gagasan || '—' }}</p></div>
          <div class="bg-sky-50 rounded-xl p-3"><p class="text-xs font-bold text-sky-600">PESAN YANG INGIN DISAMPAIKAN</p><p class="font-semibold text-slate-700 mt-0.5">{{ peta.pesan || '—' }}</p></div>
        </div>
      </div>

      <!-- Refleksi terakhir -->
      <div v-if="refleksi" class="card p-5 md:p-6">
        <p class="font-display font-bold text-slate-700 mb-3">🪞 Refleksi Terakhir <span class="text-xs font-bold text-slate-400">({{ formatTanggal(refleksi.created_at) }})</span></p>
        <div class="space-y-3">
          <div v-for="(t, i) in pertanyaanRefleksi" :key="i" class="text-sm">
            <p class="font-bold text-slate-500">{{ i + 1 }}. {{ t }}</p>
            <p class="font-semibold text-slate-700 mt-0.5 bg-slate-50 rounded-xl px-3 py-2">{{ jawabanRefleksi(`p${i + 1}`) || '—' }}</p>
          </div>
        </div>
      </div>

      <!-- Koreksi per kata (sebelum rubrik penilaian) -->
      <div class="card p-5 md:p-6 border-2 border-amber-100">
        <p class="font-display font-bold text-lg text-slate-700 mb-1">✏️ Koreksi</p>
        <p class="text-sm font-semibold text-slate-400 mb-4">Ketuk kata untuk memilih, lalu pilih Coret atau Sorot. Tulis komentar di bawah tiap baris bila perlu — komentar dipakai untuk kata di baris itu. Koreksi tersimpan bersama penilaian di bawah.</p>

        <div v-if="!fitur.penilaian" class="text-sm font-bold text-amber-600 bg-amber-50 rounded-xl p-3">
          ⚠️ Kolom penilaian belum tersedia di database. Minta admin menjalankan migrasi terbaru dulu ya.
        </div>
        <div v-else>
          <div class="space-y-2">
            <div v-for="i in 4" :key="i" class="bg-conlow rounded-xl px-3 py-2.5">
              <p class="text-[11px] font-bold text-slate-400 mb-1">BARIS {{ i }}</p>
              <div class="flex flex-wrap gap-x-1.5 gap-y-1">
                <button v-for="k in kataPerBaris[i - 1]" :key="k.awal" type="button"
                  :disabled="jenisAnotasiKata(i, k.awal) !== null"
                  class="font-display text-lg md:text-xl font-semibold rounded-lg px-1 py-0.5 transition active:scale-95 disabled:cursor-default"
                  :class="kelasKata(i, k)"
                  @click="toggleKata(i, k)">
                  {{ k.kata }}
                </button>
              </div>
              <input v-model="komentarBaris[i - 1]" type="text" :maxlength="MAKS_KOMENTAR_ANOTASI"
                class="input-cute !py-1.5 text-sm w-full mt-2"
                :placeholder="`Komentar guru untuk baris ${i} (opsional)`" />
              <p class="text-[11px] font-bold text-slate-400 mt-1 text-right">{{ MAKS_KOMENTAR_ANOTASI - komentarBaris[i - 1].length }} karakter tersisa</p>
            </div>
          </div>

          <!-- Toolbar pilih jenis (langsung diterapkan ke kata terpilih) -->
          <div v-if="kataTerpilih.length" class="mt-3 rounded-2xl bg-slate-800 p-3">
            <p class="text-xs font-bold text-slate-300 mb-2">{{ kataTerpilih.length }} kata dipilih: {{ kataTerpilih.map(k => k.kata).join(', ') }}</p>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="rounded-full px-3.5 py-1.5 text-sm font-bold bg-rose-500 text-white active:scale-95"
                @click="terapkanJenis('coret')">✂️ Coret</button>
              <button type="button" class="rounded-full px-3.5 py-1.5 text-sm font-bold bg-emerald-500 text-white active:scale-95"
                @click="terapkanJenis('sorot')">🖍️ Sorot</button>
              <button type="button" class="rounded-full px-3.5 py-1.5 text-sm font-bold bg-slate-600 text-white active:scale-95" @click="batalPilih">Batal</button>
            </div>
          </div>
          <p v-if="pesanErrorKoreksi" class="text-rose-500 text-sm font-bold mt-2">{{ pesanErrorKoreksi }}</p>

          <!-- Daftar draf koreksi -->
          <div v-if="anotasiDraf.length" class="mt-3 space-y-1.5">
            <p class="text-xs font-bold text-slate-500">KOREKSI ({{ anotasiDraf.length }}) — tersimpan bersama penilaian:</p>
            <div v-for="(a, idx) in anotasiDraf" :key="`${a.baris}-${a.awal}`"
              class="flex items-start justify-between gap-2 rounded-xl bg-white border border-slate-200 px-3 py-2">
              <p class="text-sm font-semibold text-slate-700">
                <span class="font-bold text-slate-400">Baris {{ a.baris }} • </span>
                <del v-if="a.jenis === 'coret'" class="text-rose-600 decoration-rose-500">{{ a.kata }}</del>
                <mark v-else class="bg-emerald-100 text-emerald-700 rounded px-0.5">{{ a.kata }}</mark>
                <span class="text-xs font-bold ml-1.5" :class="a.jenis === 'coret' ? 'text-rose-600' : 'text-emerald-600'">{{ a.jenis === 'coret' ? 'DICORET' : 'DISOROT' }}</span>
                <span v-if="a.komentar" class="block text-xs italic font-medium text-slate-400 mt-0.5">💬 {{ a.komentar }}</span>
              </p>
              <button type="button" class="text-rose-400 hover:text-rose-600 font-bold text-lg leading-none shrink-0 px-1" aria-label="Hapus koreksi" @click="hapusAnotasi(idx)">×</button>
            </div>
          </div>
          <p v-else class="text-sm font-semibold text-slate-400 mt-3">Belum ada koreksi. Ketuk kata di atas untuk mulai mengoreksi.</p>
        </div>
      </div>

      <!-- Penilaian guru -->
      <div class="card p-5 md:p-6 border-2 border-violet-100">
        <p class="font-display font-bold text-lg text-slate-700 mb-1">🎓 Penilaian Guru</p>
        <p class="text-sm font-semibold text-slate-400 mb-4">Beri nilai dan masukan untuk karya ini.</p>

        <div v-if="penilaianTersimpan" class="bg-violet-50 rounded-2xl p-4 mb-4 text-sm">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <p class="font-extrabold text-violet-700 text-lg">Nilai: {{ karya.nilai_guru }}/100</p>
            <p class="text-xs font-bold text-slate-400">Dinilai {{ formatTanggalWaktu(karya.dinilai_at) }}</p>
          </div>
          <p v-if="karya.skor_guru" class="font-semibold text-slate-500 mt-1.5 text-xs">
            {{ skorTersimpanText }}
          </p>
          <p v-else-if="karya.centang_guru?.length" class="font-semibold text-slate-500 mt-1.5 text-xs">
            ✓ {{ karya.centang_guru.map(namaAspek).join(', ') }}
          </p>
          <p v-if="karya.komentar_guru" class="font-semibold text-slate-600 mt-2 whitespace-pre-wrap">💬 {{ karya.komentar_guru }}</p>
          <p v-if="karya.anotasi_guru?.length" class="font-semibold text-slate-500 mt-1.5 text-xs">
            ✏️ Koreksi: {{ karya.anotasi_guru.length }} tanda per kata
          </p>
        </div>

        <div v-if="!fitur.penilaian" class="text-sm font-bold text-amber-600 bg-amber-50 rounded-xl p-3">
          ⚠️ Kolom penilaian belum tersedia di database. Minta admin menjalankan migrasi terbaru dulu ya.
        </div>
        <div v-else class="space-y-3">
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1.5">BERI SKOR TIAP ASPEK (SKALA 1–4)</label>
            <div class="space-y-1.5">
              <div v-for="a in ASPEK_PENILAIAN" :key="a.id"
                class="rounded-xl bg-white border border-slate-200 px-3 py-2.5">
                <p class="text-sm font-bold text-slate-700">{{ a.nama }}</p>
                <p class="text-xs font-medium text-slate-500 leading-snug">{{ a.indikator }}</p>
                <div class="flex items-center gap-4 mt-2">
                  <label v-for="n in [1, 2, 3, 4]" :key="n"
                    class="flex items-center gap-1.5 cursor-pointer active:scale-95">
                    <input type="radio" :name="'skor-' + a.id" :value="n" v-model="skorInput[a.id]" class="accent-violet-500 w-5 h-5" />
                    <span class="text-sm font-extrabold" :class="skorInput[a.id] === n ? 'text-violet-700' : 'text-slate-500'">{{ n }}</span>
                  </label>
                </div>
              </div>
            </div>
            <p class="text-sm font-extrabold text-violet-700 mt-2.5">
              <template v-if="nilaiOtomatis !== null">Nilai: {{ nilaiOtomatis }}/100</template>
              <template v-else>Nilai: —/100</template>
              <span class="font-bold text-slate-400">({{ skorTerisi }} dari 5 aspek terisi • total skor {{ totalSkorHitung ?? '—' }} dari 20 • total × 5 = nilai)</span>
            </p>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1.5">KOMENTAR / MASUKAN</label>
            <textarea v-model="komentarInput" rows="3" maxlength="500" class="input-cute"
              placeholder="Tulis apresiasi atau saran perbaikan untuk siswa..."></textarea>
          </div>
          <p v-if="pesanError" class="text-rose-500 text-sm font-bold">{{ pesanError }}</p>
          <p v-if="pesanSukses" class="text-emerald-600 text-sm font-bold">{{ pesanSukses }}</p>
          <button class="btn-primary" :disabled="menyimpan" @click="simpan">
            {{ menyimpan ? 'Menyimpan...' : '💾 Simpan Penilaian' }}
          </button>
        </div>
      </div>

      <!-- Skor (ringkasan hasil, paling akhir halaman) -->
      <div class="grid sm:grid-cols-2 gap-4">
        <div class="card p-5 flex items-center justify-between">
          <p class="font-display font-bold text-slate-700">🤖 Skor Otomatis</p>
          <span v-if="fitur.skor && karya.skor !== null && karya.skor !== undefined"
            class="font-display text-3xl font-extrabold" :class="skorClass(karya.skor)">{{ karya.skor }}<span class="text-base text-slate-400">/100</span></span>
          <span v-else class="font-bold text-slate-400">—</span>
        </div>
        <div class="card p-5 flex items-center justify-between">
          <p class="font-display font-bold text-slate-700">🎓 Nilai Guru</p>
          <span v-if="karya.nilai_guru !== null && karya.nilai_guru !== undefined"
            class="font-display text-3xl font-extrabold text-violet-600">{{ karya.nilai_guru }}<span class="text-base text-slate-400">/100</span></span>
          <span v-else class="font-bold text-slate-400">Belum dinilai</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { pertanyaanRefleksi } from '~/data/konten'
import { ASPEK_PENILAIAN, hitungNilaiSkala, totalSkor, normalisasiSkor, skorLengkap, namaAspek } from '~/data/penilaian'
import LarikAnotasi from '~/components/LarikAnotasi.vue'
import { pecahKata, normalisasiAnotasi, komentarPerBaris, buatAnotasiDariPilihan, MAKS_KOMENTAR_ANOTASI, type AnotasiGuru, type JenisAnotasi, type KataLarik, type KataTerpilih } from '~/utils/anotasi'

definePageMeta({ layout: 'app', middleware: 'auth-bff' })

const route = useRoute()
const supabase = useSupabase()
const id = route.params.id as string

const karya = ref<any | null>(null)
const peta = ref<any | null>(null)
const refleksi = ref<any | null>(null)
const memuat = ref(true)
const fitur = ref({ skor: false, penilaian: false })

const skorInput = ref<Record<string, number>>({})
const komentarInput = ref('')
const menyimpan = ref(false)
const pesanError = ref('')
const pesanSukses = ref('')

// Koreksi per kata (migrasi 007): draf anotasi yang disimpan BERSAMA
// skor rubrik + komentar umum lewat satu kali Simpan Penilaian.
// Komentar tiap anotasi diambil dari kolom komentar di bawah BARIS
// tempat kata itu berada (kolom komentarBaris, indeks 0-3 = baris 1-4).
const anotasiDraf = ref<AnotasiGuru[]>([])
const kataTerpilih = ref<KataTerpilih[]>([])
const komentarBaris = ref<string[]>(['', '', '', ''])
const pesanErrorKoreksi = ref('')

const sfx = useSound()

/** Nilai otomatis dari skor skala 1-4: jumlah skor × 5 (5×4=20 → 100). */
const nilaiOtomatis = computed(() => hitungNilaiSkala(skorInput.value))
const totalSkorHitung = computed(() => totalSkor(skorInput.value))
const skorTerisi = computed(() => Object.keys(skorInput.value).length)

/** Ringkasan skor tersimpan: "Kesesuaian Tema 4 • Kejelasan Amanat 3 • ...". */
const skorTersimpanText = computed(() => {
  const s = karya.value?.skor_guru ?? {}
  return ASPEK_PENILAIAN.map(a => `${a.nama} ${s[a.id] ?? '–'}`).join(' • ')
})

const larikKarya = computed(() => [
  karya.value?.baris1 ?? '',
  karya.value?.baris2 ?? '',
  karya.value?.baris3 ?? '',
  karya.value?.baris4 ?? '',
])
/** Kata-kata tiap larik beserta offsetnya (untuk pemilih kata koreksi). */
const kataPerBaris = computed(() => larikKarya.value.map(l => pecahKata(l)))
const penilaianTersimpan = computed(() => karya.value?.nilai_guru !== null && karya.value?.nilai_guru !== undefined)

/** Jenis anotasi draf yang menutupi kata ini (null bila belum dikoreksi). */
function jenisAnotasiKata(baris: number, awal: number): JenisAnotasi | null {
  return anotasiDraf.value.find(a => a.baris === baris && a.awal === awal)?.jenis ?? null
}

function kataDipilih(baris: number, awal: number): boolean {
  return kataTerpilih.value.some(s => s.baris === baris && s.awal === awal)
}

function kelasKata(baris: number, k: KataLarik): string {
  const jenis = jenisAnotasiKata(baris, k.awal)
  if (jenis === 'coret') return 'line-through text-rose-600 decoration-rose-500'
  if (jenis === 'sorot') return 'bg-emerald-100 text-emerald-700'
  if (kataDipilih(baris, k.awal)) return 'bg-amber-200 text-amber-900'
  return 'text-slate-700 hover:bg-amber-50'
}

function toggleKata(baris: number, k: KataLarik) {
  const idx = kataTerpilih.value.findIndex(s => s.baris === baris && s.awal === k.awal)
  if (idx >= 0) kataTerpilih.value.splice(idx, 1)
  else kataTerpilih.value.push({ baris, awal: k.awal, akhir: k.akhir, kata: k.kata })
  pesanErrorKoreksi.value = ''
}

function batalPilih() {
  kataTerpilih.value = []
  pesanErrorKoreksi.value = ''
}

/** Terapkan Coret/Sorot ke kata-kata terpilih — komentar tiap anotasi
 *  diambil dari kolom komentar di bawah baris kata itu. */
function terapkanJenis(jenis: JenisAnotasi) {
  pesanErrorKoreksi.value = ''
  if (!kataTerpilih.value.length) return
  const baru = buatAnotasiDariPilihan(kataTerpilih.value, jenis, komentarBaris.value)
  try {
    anotasiDraf.value = normalisasiAnotasi([...anotasiDraf.value, ...baru], larikKarya.value)
  } catch (e: any) {
    pesanErrorKoreksi.value = e?.message || 'Koreksi tidak sah.'
    return
  }
  kataTerpilih.value = []
}

function hapusAnotasi(idx: number) {
  anotasiDraf.value.splice(idx, 1)
}

function formatTanggal(s: string) {
  if (!s) return '—'
  return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}
function formatTanggalWaktu(s: string) {
  if (!s) return '—'
  return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
function skorClass(s: number) {
  if (s >= 80) return 'text-emerald-600'
  if (s >= 60) return 'text-amber-600'
  return 'text-slate-500'
}
function jawabanRefleksi(kunci: string) {
  return (refleksi.value?.jawaban ?? {})[kunci] ?? ''
}

async function muat() {
  memuat.value = true
  try {
    // Detail karya dari tabel works via BFF (bukan lagi tabel lawas `karya`).
    const r = await $fetch<{ data: { karya: any; fiturPenilaian: boolean } }>(`/api/v1/works/${id}`)
    karya.value = r.data.karya
    fitur.value = { skor: r.data.karya?.skor !== null && r.data.karya?.skor !== undefined, penilaian: r.data.fiturPenilaian }
    const data = karya.value
    if (data?.nilai_guru !== null && data?.nilai_guru !== undefined) {
      // Prefill dari skor skala 1-4 (migrasi 006). Penilaian lama (centang)
      // tidak dipetakan ke skor — guru menilai ulang dengan skala baru.
      skorInput.value = normalisasiSkor(data.skor_guru ?? {})
      komentarInput.value = data.komentar_guru ?? ''
    }
    // Prefill koreksi per kata (migrasi 007) — data tersimpan yang tidak
    // sah terhadap larik diabaikan supaya editor tetap bisa dipakai.
    // Kolom komentar per baris terisi dari komentar anotasi pertama
    // di baris itu.
    try {
      anotasiDraf.value = normalisasiAnotasi(data?.anotasi_guru ?? [], [data?.baris1, data?.baris2, data?.baris3, data?.baris4])
      komentarBaris.value = komentarPerBaris(anotasiDraf.value)
    } catch {
      anotasiDraf.value = []
      komentarBaris.value = ['', '', '', '']
    }
    const sid = data?.user_id
    if (sid && supabase) {
      const rp = await supabase.from('peta_ide')
        .select('gagasan, pesan, created_at, fenomena:fenomena_id(nama)')
        .eq('siswa_id', sid).order('created_at', { ascending: false }).limit(1).maybeSingle()
      if (!rp.error) peta.value = rp.data
      const rr = await supabase.from('refleksi')
        .select('jawaban, created_at')
        .eq('siswa_id', sid).order('created_at', { ascending: false }).limit(1).maybeSingle()
      if (!rr.error) refleksi.value = rr.data
    }
  } catch (e) {
    console.error('[guru/karya]:', e)
  }
  memuat.value = false
}

async function simpan() {
  pesanError.value = ''
  pesanSukses.value = ''
  if (!skorLengkap(skorInput.value)) {
    pesanError.value = 'Beri skor 1–4 untuk kelima aspek dulu ya.'
    return
  }
  menyimpan.value = true
  try {
    // Penilaian via BFF ke tabel works (POST /api/v1/works/[id]/nilai):
    // nilai dihitung otomatis dari skor skala (jumlah skor × 5).
    // Koreksi per kata ikut tersimpan dalam satu kali Simpan.
    const r = await $fetch<{ data: { penilaian: any } }>(`/api/v1/works/${id}/nilai`, {
      method: 'POST',
      body: {
        skor: skorInput.value,
        komentar: komentarInput.value?.trim() ? komentarInput.value.trim() : '',
        anotasi: anotasiDraf.value,
      },
    })
    pesanSukses.value = 'Penilaian tersimpan! 🎉'
    sfx.success()
    // Perbarui tampilan lokal langsung (tanpa menunggu muat ulang).
    if (karya.value) {
      karya.value.nilai_guru = r.data.penilaian.nilai_guru
      karya.value.skor_guru = r.data.penilaian.skor_guru ?? skorInput.value
      karya.value.centang_guru = r.data.penilaian.centang_guru ?? null
      karya.value.komentar_guru = r.data.penilaian.komentar_guru
      karya.value.dinilai_at = r.data.penilaian.dinilai_at
      karya.value.anotasi_guru = r.data.penilaian.anotasi_guru ?? anotasiDraf.value
    }
  } catch (e: any) {
    console.error(e)
    const status = e?.response?.status ?? e?.statusCode
    const pesan = e?.data?.message || e?.message || ''
    pesanError.value = status === 503 || /kolom penilaian belum tersedia/i.test(pesan)
      ? 'Kolom penilaian belum tersedia di database. Minta admin menjalankan migrasi terbaru.'
      : 'Gagal menyimpan penilaian. Coba lagi ya!'
  }
  menyimpan.value = false
}

onMounted(muat)
</script>
