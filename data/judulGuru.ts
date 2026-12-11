/**
 * Model Judul Pembelajaran buatan guru (Tahap 3 — rombak).
 * Hierarki: Guru → Judul Pembelajaran → Fenomena → Tahap (template) → Soal.
 * Penyimpanan (model A): API /api/v1/judul per akun guru (Supabase);
 * localStorage hanya dipakai untuk progres pratinjau + impor satu kali
 * judul lokal lama (lihat composables/useJudulGuru.ts).
 * Migrasi SQL ada di supabase/migrasi-judul-guru.sql.
 *
 * Katalog template: dari prototipe-dashboard-guru-kreasi-pantun.html
 * (17 template; brief menyebut 16 — file prototipe memuat 17 karena
 * "Materi Bebas" ditambahkan belakangan; semua 17 diimplementasikan).
 * Penyimpangan bentuk dari def() prototipe (dicatat di docs/rombak/tahap-3.md):
 * - pasangKelompok: {utama, kelompok[], pengecoh[]} (lebih eksplisit dari
 *   {utama, kata[], kunci[]} prototipe).
 * - kelompokSuku: bentuk revisi {baris[], keranjang[]} (bukan {larik[], kelompok[] angka}).
 * - perbaikiSuku: bentuk revisi {baris, kataTarget, pilihan, kunci, penjelasan}.
 * - isiRumpang: bentuk revisi {pantun, pilihan, kunci:{1,2}, alasan[]} (2 rumpang).
 * - tulis: mode ditambah tantangan/pertanyaan/ajakan/bebas dari v2.
 * - evaluasi: {struktur[], kreativitas[]} (bukan item[] datar).
 * Template kontainer (eksplorasi4, tulis2, pilihMakanan) TIDAK ada di
 * pemilih template — hanya dipakai Paket Bawaan (hasil Tahap 1+2).
 */

export interface TahapGuru {
  id: string
  nama: string
  template: string
  label5E: string
  syarat: 'semua' | 'baca'
  umpan: 'langsung' | 'tunda'
  bolehUlang: boolean
  data: Record<string, any>
}

export interface FenomenaGuru {
  id: string
  nama: string
  deskripsi: string
  ilustrasi: string
  warna: string
  ikon: string
  lencana: { nama: string; pesan: string; gambar_url?: string }
  tahap: TahapGuru[]
  arsip?: boolean
}

export interface JudulGuru {
  id: string
  pemilik: string
  bawaan?: boolean
  nama: string
  deskripsi: string
  cover: string
  mode: 'wajib' | 'bebas'
  status: 'draf' | 'terbit' | 'arsip'
  kelas: string[]
  suplemen?: string
  fenomena: FenomenaGuru[]
  dibuat: number
  diubah: number
}

export interface TemplateGuru {
  id: string
  nama: string
  grup: string
  desc: string
  layout: string
  def: () => Record<string, any>
}

export const TEMPLATE_GURU: TemplateGuru[] = [
  { id: 'artikel', nama: '📄 Artikel + Pertanyaan', grup: 'Kenali', desc: 'Teks + pertanyaan pemantik.', layout: 'Judul tahap → Teks artikel → Pertanyaan pemantik → Tombol selesai', def: () => ({ teks: '', pertanyaan: [''] }) },
  { id: 'video', nama: '🎬 Video + Pertanyaan', grup: 'Kenali', desc: 'Link video + pertanyaan.', layout: 'Judul tahap → Video → Pertanyaan pemantik → Tombol selesai', def: () => ({ url: '', pertanyaan: [''] }) },
  { id: 'gambar', nama: '🖼️ Gambar + Pertanyaan', grup: 'Kenali', desc: 'Link gambar + pertanyaan.', layout: 'Judul tahap → Gambar → Pertanyaan pemantik → Tombol selesai', def: () => ({ url: '', pertanyaan: [''] }) },
  { id: 'bebas', nama: '📝 Materi Bebas (isi sendiri)', grup: 'Kenali', desc: 'Satu blok teks bebas yang diisi guru.', layout: 'Judul tahap → Teks bebas (diisi guru) → Tombol selesai', def: () => ({ teks: '', pertanyaan: [] }) },
  { id: 'pilah', nama: '🗂️ Pilah 2 Kelompok', grup: 'Eksplorasi', desc: 'Kelompokkan item ke 2 kelompok.', layout: 'Judul tahap → Instruksi → 2 kelompok + item → Tombol Periksa → Pembahasan → Tombol lanjut', def: () => ({ kelompok: ['Kelompok A', 'Kelompok B'], item: [{ teks: '', kelompok: 'Kelompok A' }] }) },
  { id: 'benarSalah', nama: '✅❌ Benar–Salah', grup: 'Eksplorasi', desc: 'Tentukan benar / salah + pembahasan.', layout: 'Judul tahap → Pernyataan → Tombol Benar / Salah → Pembahasan → Tombol lanjut', def: () => ({ item: [{ teks: '', benar: true, pembahasan: '' }] }) },
  { id: 'kuis', nama: '📝 Kuis Pilihan Ganda', grup: 'Eksplorasi', desc: 'Soal + pilihan + kunci.', layout: 'Judul tahap → Soal → Pilihan jawaban → Pembahasan → Tombol lanjut', def: () => ({ soal: [{ teks: '', pilihan: ['', '', ''], kunci: 0, pembahasan: '' }] }) },
  { id: 'susun', nama: '🔀 Susun Larik Pantun', grup: 'Eksplorasi', desc: 'Susun 4 baris acak jadi pantun benar.', layout: 'Judul tahap → Baris acak → Urutan pilihan peserta didik → Tombol Periksa → Tombol lanjut', def: () => ({ acak: ['', '', '', ''], benar: ['', '', '', ''] }) },
  { id: 'pasangRima', nama: '🔗 Pasang Rima', grup: 'Eksplorasi', desc: 'Pasangkan kata berima.', layout: 'Judul tahap → Kolom kata kiri → Kolom kata kanan → Daftar pasangan → Tombol Periksa', def: () => ({ pasangan: [['', '']] }) },
  { id: 'pasangKelompok', nama: '👥 Pasang Rima Berkelompok', grup: 'Eksplorasi', desc: '1 kata utama + kelompok rimanya.', layout: 'Judul tahap → Kata utama → Daftar kata → Pilihan kelompok rima → Tombol Periksa', def: () => ({ utama: '', kelompok: [''], pengecoh: [''] }) },
  { id: 'hitungSuku', nama: '🔢 Hitung Suku Kata', grup: 'Eksplorasi', desc: 'Jawab jumlah suku kata tiap baris.', layout: 'Judul tahap → Baris pantun → Kolom jawaban angka → Tombol Periksa', def: () => ({ larik: [{ teks: '', kunci: 10 }] }) },
  { id: 'kelompokSuku', nama: '🧺 Kelompokkan Suku Kata', grup: 'Eksplorasi', desc: 'Masukkan baris ke keranjang jumlah suku kata.', layout: 'Judul tahap → Baris pantun → Keranjang jumlah suku kata → Tombol Periksa', def: () => ({ baris: [{ teks: '', kelompok: '9 suku kata' }], keranjang: ['9 suku kata', '11 suku kata'] }) },
  { id: 'perbaikiSuku', nama: '🛠️ Perbaiki Suku Kata', grup: 'Eksplorasi', desc: 'Pilih kata pengganti agar baris masuk 8–12.', layout: 'Judul tahap → Baris bermasalah → Pilihan kata pengganti → Hasil + jumlah suku kata → Tombol Periksa', def: () => ({ baris: '', kataTarget: '', pilihan: ['', ''], kunci: '', penjelasan: '' }) },
  { id: 'isiRumpang', nama: '✍️ Isi Rumpang Pantun', grup: 'Eksplorasi', desc: 'Lengkapi baris rumpang dengan kata berima.', layout: 'Judul tahap → Bait rumpang → Pilihan kata → Alasan rima → Tombol Periksa', def: () => ({ pantun: ['', '', '', ''], pilihan: ['', ''], kunci: { 1: '', 2: '' }, alasan: [''] }) },
  { id: 'tulis', nama: '✒️ Tulis Pantun (Asah)', grup: 'Asah', desc: 'Kata kunci / sampiran / isi / tantangan / pertanyaan / ajakan, dengan cek pantun benar.', layout: 'Judul tahap → Instruksi + kata kunci / sampiran / isi → Kolom tulis 4 baris → Cek pantun live → Tombol Simpan Karya', def: () => ({ mode: 'kataKunci', instruksi: '', kataKunci: [''], sampiran: [], isi: [], tantangan: [] }) },
  { id: 'refleksiApresiasi', nama: '🪞🏅 Refleksi / Apresiasi Otomatis', grup: 'Ekspresikan', desc: 'Otomatis: sempurna → lencana, pernah salah → refleksi.', layout: 'Judul tahap → Cabang otomatis: Apresiasi (kartu lencana + suplemen) ATAU Refleksi (pantun + soal isian + suplemen) → Tombol lanjut', def: () => ({ pantun: ['', '', '', ''], kunci: { jumlahBaris: '', sampiran: '', isi: '', sajak: '', rimaBaris1: '', rimaBaris2: '', sukuBaris3: '' } }) },
  { id: 'evaluasi', nama: '📋 Refleksi Diri + Checklist', grup: 'Evaluasi', desc: 'Centang pernyataan + refleksi bebas.', layout: 'Judul tahap → Lembar Refleksi Diri (10 pernyataan) → Kolom refleksi bebas → Tombol Simpan Evaluasi → Rapor', def: () => ({ struktur: [''], kreativitas: [''] }) },
]

export const GRUP_TEMPLATE = ['Kenali', 'Eksplorasi', 'Asah', 'Ekspresikan', 'Evaluasi']

export function tplGuru(id: string): TemplateGuru | undefined {
  return TEMPLATE_GURU.find(t => t.id === id)
}

/** ID acak pendek untuk entitas baru (pratinjau lokal; bukan UUID server). */
export function uidGuru(): string {
  return `g${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`
}

/** Tahap baru dari template — konten mulai KOSONG untuk diisi guru (prototipe). */
export function tahapBaru(templateId: string, nama?: string): TahapGuru {
  const tpl = tplGuru(templateId)
  return {
    id: uidGuru(),
    nama: nama || tpl?.nama.replace(/^[^\s]+\s/, '') || 'Tahap Baru',
    template: templateId,
    label5E: '',
    syarat: 'semua',
    umpan: 'langsung',
    bolehUlang: true,
    data: tpl ? tpl.def() : {},
  }
}

export function fenomenaBaru(): FenomenaGuru {
  return {
    id: uidGuru(),
    nama: 'Fenomena Baru',
    deskripsi: '',
    ilustrasi: '',
    warna: 'sky',
    ikon: '🌿',
    lencana: { nama: 'Lencana Baru', pesan: 'Hebat! Kamu menyelesaikan fenomena ini.' },
    tahap: [],
  }
}
