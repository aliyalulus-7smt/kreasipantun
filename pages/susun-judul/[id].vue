<template>
  <!-- Rute anak (pratinjau) dirender di sini — tanpa outlet ini, /susun-judul/:id/pratinjau
       hanya menampilkan editor lagi. Bila rute anak tidak aktif, editor di bawah yang tampil. -->
  <NuxtPage v-if="anakAktif" />
  <div v-else-if="loading" class="card p-8 text-center">Memuat editor...</div>
  <div v-else-if="!judul" class="card p-8 text-center">
    <p class="font-bold">Judul tidak ditemukan.</p>
    <NuxtLink to="/susun-judul" class="btn-primary mt-4">← Kembali ke Daftar Judul</NuxtLink>
  </div>

  <!-- Paket Bawaan: hanya bisa disalin, tidak diedit -->
  <div v-else-if="judul.bawaan" class="card p-8 text-center max-w-xl mx-auto">
    <p class="text-4xl">📦</p>
    <h1 class="page-title mt-2">{{ judul.nama }}</h1>
    <p class="page-sub">Paket Bawaan tidak bisa diedit langsung. Salin dulu, lalu edit salinannya.</p>
    <div class="flex flex-wrap justify-center gap-3 mt-4">
      <button class="btn-primary" @click="salin">📋 Salin & Edit</button>
      <NuxtLink :to="`/susun-judul/${judul.id}/pratinjau`" class="btn-secondary">👀 Pratinjau sebagai Siswa</NuxtLink>
      <NuxtLink to="/susun-judul" class="btn-secondary">← Daftar Judul</NuxtLink>
    </div>
  </div>

  <div v-else>
    <!-- Kepala editor: status + isi judul terlihat sekilas, aksi utama menonjol -->
    <div class="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0">
        <span class="pill bg-lime-100 text-lime-800">✏️ EDITOR JUDUL</span>
        <h1 class="page-title mt-2">{{ judul.nama }}</h1>
        <p class="page-sub mt-2">
          <span class="badge mr-2" :class="judul.status === 'terbit' ? 'bg-emerald-100 text-emerald-700' : judul.status === 'arsip' ? 'bg-slate-200 text-slate-600' : 'bg-amber-100 text-amber-700'">{{ judul.status === 'terbit' ? 'Terbit' : judul.status === 'arsip' ? 'Arsip' : 'Draf' }}</span>
          {{ ringkas.fen }} fenomena · {{ ringkas.tahap }} tahap · {{ judul.mode === 'wajib' ? 'urutan wajib' : 'urutan bebas' }} · kelas: {{ judul.kelas.join(', ') || '—' }}
        </p>
        <p class="text-sm text-slate-500 font-semibold mt-1">Semua perubahan disimpan lewat tombol Simpan. Coba dulu lewat “Coba sebagai Siswa” sebelum diterbitkan.</p>
      </div>
      <div class="flex flex-wrap gap-2 w-full sm:w-auto">
        <button class="btn-primary w-full sm:w-auto" @click="simpan">💾 Simpan</button>
        <NuxtLink :to="`/susun-judul/${judul.id}/pratinjau`" class="btn-secondary">👀 Coba sebagai Siswa</NuxtLink>
        <NuxtLink to="/susun-judul" class="btn-secondary">← Daftar Judul</NuxtLink>
      </div>
    </div>
    <p v-if="pesan" class="card !rounded-2xl bg-emerald-50 text-emerald-700 font-bold p-3 mb-4">{{ pesan }}</p>
    <p v-if="gagal" class="card !rounded-2xl bg-rose-50 text-rose-700 font-bold p-3 mb-4">{{ gagal }}</p>

    <!-- ============ 1 · Info judul ============ -->
    <div class="card !rounded-3xl p-5 mb-6 space-y-3">
      <h2 class="font-extrabold">1 · 📘 Info Judul</h2>
      <p class="text-sm text-slate-500 font-semibold -mt-2">Nama, sampul, dan kelas yang memakai judul ini.</p>
      <div class="grid md:grid-cols-2 gap-3">
        <label class="block text-sm font-bold">Nama judul <input v-model="judul.nama" class="input mt-1" /></label>
        <label class="block text-sm font-bold">Sampul (emoji atau tautan gambar) <input v-model="judul.cover" class="input mt-1" /></label>
      </div>
      <label class="block text-sm font-bold">Deskripsi <textarea v-model="judul.deskripsi" rows="2" class="input mt-1" /></label>
      <div class="grid md:grid-cols-2 gap-3">
        <label class="block text-sm font-bold">Mode urutan
          <select v-model="judul.mode" class="input mt-1">
            <option value="wajib">Wajib urut (fenomena & tahap terkunci berurutan)</option>
            <option value="bebas">Bebas (semua terbuka)</option>
          </select>
        </label>
        <div>
          <p class="text-sm font-bold mb-1">Kelas yang memakai judul ini</p>
          <div class="flex flex-wrap gap-2">
            <span v-for="(k, i) in judul.kelas" :key="i" class="chip">{{ k }} <button @click="judul.kelas.splice(i, 1)">✕</button></span>
          </div>
          <div class="flex gap-2 mt-2">
            <select v-model="kelasPilih" class="input">
              <option value="">— Pilih kelas —</option>
              <option v-for="k in daftarKelas" :key="k.id" :value="k.nama" :disabled="judul.kelas.includes(k.nama)">{{ k.nama }}{{ k.kode ? ' · ' + k.kode : '' }}</option>
            </select>
            <button class="btn-secondary !px-3" :disabled="!kelasPilih" @click="tambahKelas">+ Kelas</button>
          </div>
          <p v-if="kelasGagal" class="text-xs text-slate-400 font-semibold mt-1.5">Daftar kelas tidak bisa dimuat — coba muat ulang halaman.</p>
          <p v-else-if="!daftarKelas.length" class="text-xs text-slate-400 font-semibold mt-1.5">Belum ada kelas — buat dulu di <NuxtLink to="/guru" class="text-primary">Panel Guru</NuxtLink>.</p>
          <p v-else class="text-xs text-slate-400 font-semibold mt-1.5">Hanya kelas yang kamu buat di Panel Guru yang bisa dipilih.</p>
        </div>
      </div>
    </div>

    <!-- ============ 2 · Fenomena & tahap ============ -->
    <div class="card !rounded-3xl p-5 mb-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-extrabold">2 · 🌿 Fenomena ({{ judul.fenomena.length }})</h2>
        <button class="btn-secondary !px-3" @click="tambahFenomena">+ Fenomena</button>
      </div>
      <p class="text-sm text-slate-500 font-semibold mt-1">Pilih satu fenomena untuk mengatur tahap-tahap di dalamnya. Angka di chip = jumlah tahap fenomena itu.</p>
      <div class="flex flex-wrap gap-2 mt-3">
        <button v-for="(f, i) in judul.fenomena" :key="f.id" class="chip" :class="fenId === f.id ? '!bg-lime-600 !text-white' : f.arsip ? '!bg-slate-200 !text-slate-500 line-through' : ''" @click="fenId = f.id; tahapId = null">
          {{ f.ikon }} {{ f.nama }} · {{ f.tahap.length }} tahap{{ f.arsip ? ' (arsip)' : '' }}
        </button>
      </div>

      <div v-if="fenomenaAktif" class="mt-4 border-t pt-4 space-y-3">
        <div class="grid md:grid-cols-3 gap-3">
          <label class="block text-sm font-bold">Nama <input v-model="fenomenaAktif.nama" class="input mt-1" /></label>
          <label class="block text-sm font-bold">Ikon <input v-model="fenomenaAktif.ikon" class="input mt-1" /></label>
          <label class="block text-sm font-bold">Warna
            <select v-model="fenomenaAktif.warna" class="input mt-1">
              <option v-for="w in ['sky', 'emerald', 'amber', 'rose', 'violet', 'orange', 'pink', 'lime', 'teal', 'cyan']" :key="w" :value="w">{{ w }}</option>
            </select>
          </label>
        </div>
        <label class="block text-sm font-bold">Deskripsi <input v-model="fenomenaAktif.deskripsi" class="input mt-1" /></label>
        <label class="block text-sm font-bold">Ilustrasi (tautan gambar, opsional) <input v-model="fenomenaAktif.ilustrasi" class="input mt-1" /></label>
        <div class="grid md:grid-cols-2 gap-3">
          <label class="block text-sm font-bold">Nama lencana (wajib) <input v-model="fenomenaAktif.lencana.nama" class="input mt-1" /></label>
          <label class="block text-sm font-bold">Pesan lencana <input v-model="fenomenaAktif.lencana.pesan" class="input mt-1" /></label>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn-secondary !px-3" @click="geserFenomena(-1)">↑ Naik</button>
          <button class="btn-secondary !px-3" @click="geserFenomena(1)">↓ Turun</button>
          <button v-if="fenomenaAktif.arsip" class="btn-secondary !px-3" @click="fenomenaAktif.arsip = false">📂 Pulihkan dari Arsip</button>
          <button v-else class="btn-secondary !px-3" @click="arsipAtauHapusFenomena">🗄️ Arsipkan / Hapus</button>
        </div>
        <p class="text-xs text-slate-500">Fenomena yang sudah dikerjakan siswa (di pratinjau) tidak bisa dihapus — hanya bisa diarsipkan. Fenomena arsip tidak tampil di pratinjau dan tidak ikut cek pra-terbit.</p>

        <!-- ============ Tahap ============ -->
        <div class="border-t pt-4">
          <h3 class="font-extrabold">Tahap di fenomena ini ({{ fenomenaAktif.tahap.length }})</h3>
          <div class="flex flex-wrap gap-2 mt-2">
            <button v-for="t in fenomenaAktif.tahap" :key="t.id" class="chip" :class="tahapId === t.id ? '!bg-lime-600 !text-white' : ''" @click="tahapId = t.id">
              {{ t.nama }} · {{ namaTemplate(t.template) }}
            </button>
          </div>

          <div v-if="tahapAktif" class="mt-4 space-y-3">
            <div class="grid md:grid-cols-2 gap-3">
              <label class="block text-sm font-bold">Nama tahap <input v-model="tahapAktif.nama" class="input mt-1" /></label>
              <label class="block text-sm font-bold">Label 5E
                <select v-model="tahapAktif.label5E" class="input mt-1">
                  <option value="">— tanpa label —</option>
                  <option>Kenali (Engage)</option>
                  <option>Eksplorasi (Explore)</option>
                  <option>Ekspresikan (Explain)</option>
                  <option>Asah (Elaborate)</option>
                  <option>Evaluasi (Evaluate)</option>
                </select>
              </label>
            </div>
            <div class="grid md:grid-cols-3 gap-3">
              <label class="block text-sm font-bold">Syarat selesai
                <select v-model="tahapAktif.syarat" class="input mt-1">
                  <option value="semua">Semua benar / selesai</option>
                  <option value="baca">Cukup dibaca / dibuka</option>
                </select>
              </label>
              <label class="block text-sm font-bold">Umpan balik
                <select v-model="tahapAktif.umpan" class="input mt-1">
                  <option value="langsung">Langsung</option>
                  <option value="tunda">Ditunda</option>
                </select>
              </label>
              <label class="flex items-center gap-2 text-sm font-bold"><input type="checkbox" v-model="tahapAktif.bolehUlang" /> Boleh diulang siswa</label>
            </div>
            <div>
              <p class="text-sm font-bold mb-1">Template: {{ namaTemplate(tahapAktif.template) }} — {{ deskripsiTemplate(tahapAktif.template) }}</p>
              <p class="text-xs text-slate-500 mb-2">Susunan halaman: {{ layoutTemplate(tahapAktif.template) }}</p>
              <div class="flex flex-wrap gap-2">
                <button class="btn-secondary !px-3" @click="geserTahap(-1)">↑ Naik</button>
                <button class="btn-secondary !px-3" @click="geserTahap(1)">↓ Turun</button>
                <button class="btn-secondary !px-3 !text-rose-600" @click="hapusTahap">🗑️ Hapus Tahap</button>
              </div>
            </div>

            <!-- Isi tahap -->
            <div class="card !rounded-2xl p-4 bg-slate-50">
              <h4 class="font-bold text-sm mb-3">Isi konten tahap (diisi guru)</h4>
              <EditorKonten :template="tahapAktif.template" :target="tahapAktif" />
              <!-- Anak kontainer -->
              <div v-if="tahapAktif.template === 'eksplorasi4'" class="mt-4 space-y-4">
                <p class="text-sm font-bold">Misi (harus tepat 4 untuk terbit)</p>
                <div v-for="(m, i) in tahapAktif.data.misi" :key="i" class="card !rounded-2xl p-4">
                  <div class="flex flex-wrap gap-2 mb-2">
                    <input v-model="m.nama" class="input flex-1" placeholder="Nama misi..." />
                    <select v-model="m.template" class="input !w-auto" @change="resetMisi(m)">
                      <option v-for="t in TEMPLATE_GURU" :key="t.id" :value="t.id">{{ t.nama }}</option>
                    </select>
                    <button class="btn-secondary !px-3" @click="tahapAktif.data.misi.splice(i, 1)">✕</button>
                  </div>
                  <EditorKonten :template="m.template" :target="m" />
                </div>
                <button class="btn-secondary !px-3" @click="tahapAktif.data.misi.push({ nama: 'Misi Baru', template: 'benarSalah', data: tplGuru('benarSalah')!.def() })">+ Misi</button>
              </div>
              <div v-if="tahapAktif.template === 'tulis2'" class="mt-4 space-y-4">
                <p class="text-sm font-bold">Tugas tulis (harus tepat 2 untuk terbit)</p>
                <div v-for="(tg, i) in tahapAktif.data.tugas" :key="i" class="card !rounded-2xl p-4">
                  <div class="flex flex-wrap gap-2 mb-2">
                    <span class="font-bold text-sm self-center">Tugas {{ i + 1 }}</span>
                    <button class="btn-secondary !px-3 ml-auto" @click="tahapAktif.data.tugas.splice(i, 1)">✕</button>
                  </div>
                  <EditorKonten template="tulis" :target="tg" />
                </div>
                <button class="btn-secondary !px-3" @click="tahapAktif.data.tugas.push({ mode: 'bebas', instruksi: '', kataKunci: [], sampiran: [], isi: [], tantangan: [] })">+ Tugas</button>
              </div>
            </div>

            <!-- Pratinjau mini tahap ini -->
            <div>
              <h4 class="font-bold text-sm mb-2">👀 Pratinjau tahap ini (tampilan siswa)</h4>
              <PemainTahap :judul="judul" :fenomena="fenomenaAktif" :tahap="tahapAktif" @perubahan="() => {}" @selesai="() => {}" />
            </div>
          </div>

          <!-- Tambah tahap dari katalog -->
          <div class="mt-6 border-t pt-4">
            <h4 class="font-bold text-sm mb-2">＋ Tambah tahap dari katalog template (tahap baru mulai KOSONG)</h4>
            <div v-for="g in GRUP_TEMPLATE" :key="g" class="mb-3">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-500">{{ g }}</p>
              <div class="grid md:grid-cols-2 gap-2 mt-1">
                <button v-for="t in TEMPLATE_GURU.filter(x => x.grup === g)" :key="t.id" class="card !rounded-2xl p-3 text-left hover:border-lime-400" @click="tambahTahap(t.id)">
                  <p class="font-bold text-sm">{{ t.nama }}</p>
                  <p class="text-xs text-slate-500">{{ t.desc }}</p>
                  <p class="text-xs text-lime-700 mt-1">📄 {{ t.layout }}</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ============ 3 · Cek Pra-Terbit ============ -->
    <div class="card !rounded-3xl p-5 mb-6" :class="hasil.error.length ? 'border-2 border-rose-300' : 'border-2 border-emerald-300'">
      <h2 class="font-extrabold">3 · ✅ Langkah Terakhir: Cek Pra-Terbit (otomatis)</h2>
      <p class="text-sm text-slate-500 font-semibold mt-1">Daftar ini diperbarui otomatis setiap ada perubahan. Selama masih ada kekurangan, tombol Terbit terkunci.</p>
      <p v-if="hasil.error.length" class="text-sm font-bold text-rose-600 mt-2">⛔ {{ hasil.error.length }} kekurangan — tombol Terbit diblokir sampai semua diperbaiki.</p>
      <p v-else class="text-sm font-bold text-emerald-600 mt-2">✓ Semua cek lolos — judul bisa diterbitkan.</p>
      <ul class="mt-2 space-y-1">
        <li v-for="(e, i) in hasil.error" :key="'e' + i" class="text-sm text-rose-700">⛔ <b>{{ e.lokasi }}:</b> {{ e.pesan }}</li>
        <li v-for="(w, i) in hasil.peringatan" :key="'w' + i" class="text-sm text-amber-600">⚠️ <b>{{ w.lokasi }}:</b> {{ w.pesan }}</li>
      </ul>
      <div class="flex flex-wrap gap-2 mt-4">
        <button class="btn-primary" :disabled="!hasil.bisaTerbit || judul.status === 'terbit'" @click="terbitkan">🚀 Terbitkan</button>
        <button v-if="judul.status === 'terbit'" class="btn-secondary" @click="tarikDraf">↩️ Tarik ke Draf</button>
        <button class="btn-secondary" @click="arsipkanJudul">🗄️ Arsipkan Judul</button>
        <button class="btn-secondary !text-rose-600" @click="mulaiKosong">🧹 Mulai dari Kosong</button>
      </div>
      <p class="text-xs text-slate-500 mt-2">Terbit = judul dipasang ke kelas yang tercantum di Info Judul. Pratinjau "Coba sebagai Siswa" tetap bisa dibuka meski status masih draf.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ambilJudul, simpanJudul, salinPaketBawaan, fenomenaDikerjakan, pesanGalat } from '~/composables/useJudulGuru'
import { TEMPLATE_GURU, GRUP_TEMPLATE, tplGuru, tahapBaru, fenomenaBaru } from '~/data/judulGuru'
import type { JudulGuru } from '~/data/judulGuru'
import { cekPraTerbit } from '~/utils/cekPraTerbit'

definePageMeta({ layout: 'app', middleware: 'guru-susun' })

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const judul = ref<JudulGuru | null>(null)
const fenId = ref<string | null>(null)
const tahapId = ref<string | null>(null)
const kelasPilih = ref('')
const daftarKelas = ref<any[]>([])
const kelasGagal = ref(false)
const pesan = ref('')
const gagal = ref('')

const fenomenaAktif = computed(() => judul.value?.fenomena.find(f => f.id === fenId.value) || null)
const tahapAktif = computed(() => fenomenaAktif.value?.tahap.find(t => t.id === tahapId.value) || null)
const hasil = computed(() => judul.value ? cekPraTerbit(judul.value) : { error: [], peringatan: [], bisaTerbit: false })
// Rute anak aktif (mis. /susun-judul/:id/pratinjau) → tampilkan outlet anak,
// bukan editor. Tanpa ini, halaman anak tidak pernah ter-render.
const anakAktif = computed(() => route.path.endsWith('/pratinjau'))
/** Ringkasan isi judul untuk kepala editor (hanya hitungan tampilan). */
const ringkas = computed(() => {
  if (!judul.value) return { fen: 0, tahap: 0 }
  const aktif = judul.value.fenomena.filter(f => !f.arsip)
  return { fen: aktif.length, tahap: aktif.reduce((a, f) => a + f.tahap.length, 0) }
})

function namaTemplate(id: string) { return tplGuru(id)?.nama || id }
function deskripsiTemplate(id: string) { return tplGuru(id)?.desc || '' }
function layoutTemplate(id: string) { return tplGuru(id)?.layout || '—' }

async function simpan(pesanTampil = 'Tersimpan ✓') {
  if (!judul.value) return
  // Ingat posisi pilihan (indeks) — id anak bisa berubah saat simpan pertama.
  const fenLama = judul.value.fenomena.findIndex(f => f.id === fenId.value)
  const tahapLama = fenLama >= 0 ? judul.value.fenomena[fenLama].tahap.findIndex(t => t.id === tahapId.value) : -1
  try {
    const baru = await simpanJudul(judul.value)
    judul.value = baru
    if (baru.fenomena.length) {
      const fi = fenLama >= 0 && fenLama < baru.fenomena.length ? fenLama : 0
      fenId.value = baru.fenomena[fi].id
      const ti = tahapLama >= 0 && tahapLama < baru.fenomena[fi].tahap.length ? tahapLama : -1
      tahapId.value = ti >= 0 ? baru.fenomena[fi].tahap[ti].id : null
    } else {
      fenId.value = null
      tahapId.value = null
    }
    pesan.value = pesanTampil
    gagal.value = ''
  } catch (e) {
    gagal.value = pesanGalat(e)
    pesan.value = ''
  }
  setTimeout(() => { pesan.value = ''; gagal.value = '' }, 3000)
}
async function salin() {
  try {
    const j = await salinPaketBawaan()
    router.push(`/susun-judul/${j.id}`)
  } catch (e) { gagal.value = pesanGalat(e) }
}
function tambahKelas() {
  const k = kelasPilih.value
  if (!judul.value || !k) return
  if (!judul.value.kelas.includes(k)) judul.value.kelas.push(k)
  kelasPilih.value = ''
}
function tambahFenomena() {
  if (!judul.value) return
  const f = fenomenaBaru()
  judul.value.fenomena.push(f)
  fenId.value = f.id
  tahapId.value = null
}
function geserFenomena(dir: number) {
  if (!judul.value || !fenomenaAktif.value) return
  const arr = judul.value.fenomena
  const i = arr.findIndex(f => f.id === fenomenaAktif.value!.id)
  const j = i + dir
  if (i < 0 || j < 0 || j >= arr.length) return
  ;[arr[i], arr[j]] = [arr[j], arr[i]]
}
function arsipAtauHapusFenomena() {
  if (!judul.value || !fenomenaAktif.value) return
  const f = fenomenaAktif.value
  if (fenomenaDikerjakan(judul.value.id, f.id)) {
    if (!confirm(`Fenomena "${f.nama}" sudah dikerjakan siswa (pratinjau) sehingga tidak bisa dihapus. Arsipkan saja?`)) return
    f.arsip = true
  } else {
    if (!confirm(`Hapus fenomena "${f.nama}" beserta semua tahapnya?`)) return
    judul.value.fenomena = judul.value.fenomena.filter(x => x.id !== f.id)
    fenId.value = null
    tahapId.value = null
  }
  simpan('Fenomena diperbarui ✓')
}
function tambahTahap(templateId: string) {
  if (!fenomenaAktif.value) return
  const t = tahapBaru(templateId)
  fenomenaAktif.value.tahap.push(t)
  tahapId.value = t.id
}
function geserTahap(dir: number) {
  if (!fenomenaAktif.value || !tahapAktif.value) return
  const arr = fenomenaAktif.value.tahap
  const i = arr.findIndex(t => t.id === tahapAktif.value!.id)
  const j = i + dir
  if (i < 0 || j < 0 || j >= arr.length) return
  ;[arr[i], arr[j]] = [arr[j], arr[i]]
}
function hapusTahap() {
  if (!fenomenaAktif.value || !tahapAktif.value) return
  if (!confirm(`Hapus tahap "${tahapAktif.value.nama}"?`)) return
  fenomenaAktif.value.tahap = fenomenaAktif.value.tahap.filter(t => t.id !== tahapAktif.value!.id)
  tahapId.value = null
}
function resetMisi(m: any) {
  const tpl = tplGuru(m.template)
  if (tpl) m.data = tpl.def()
}
function terbitkan() {
  if (!judul.value || !hasil.value.bisaTerbit) return
  judul.value.status = 'terbit'
  simpan('Judul diterbitkan 🚀 — dipasang ke kelas: ' + (judul.value.kelas.join(', ') || '—'))
}
function tarikDraf() {
  if (!judul.value) return
  judul.value.status = 'draf'
  simpan('Judul ditarik ke draf ✓')
}
function arsipkanJudul() {
  if (!judul.value) return
  judul.value.status = 'arsip'
  simpan('Judul diarsipkan ✓')
}
function mulaiKosong() {
  if (!judul.value) return
  if (!confirm('Mulai dari Kosong akan menghapus SEMUA fenomena & tahap judul ini dan menggantinya dengan 1 fenomena kosong. Lanjutkan?')) return
  judul.value.fenomena = [fenomenaBaru()]
  fenId.value = judul.value.fenomena[0].id
  tahapId.value = null
  simpan('Judul dikosongkan — mulai dari 1 fenomena kosong ✓')
}

onMounted(async () => {
  try {
    judul.value = await ambilJudul(route.params.id as string)
  } catch (e) {
    gagal.value = pesanGalat(e)
  }
  if (judul.value && judul.value.fenomena.length) fenId.value = judul.value.fenomena[0].id
  // Daftar kelas milik guru (dari API kelas, sesi yang sama) untuk dropdown
  // "Kelas yang memakai judul ini" — hanya kelas guru ini yang bisa dipilih.
  try {
    const r: any = await $fetch('/api/v1/classes')
    daftarKelas.value = r?.data?.kelas || []
  } catch {
    kelasGagal.value = true
  }
  loading.value = false
})
</script>
