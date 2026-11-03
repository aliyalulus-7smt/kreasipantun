# Baseline Tahap 1 — Sistem Awal Kreasi Pantun (setia, sebelum revisi & rombak)

Dokumen acuan untuk Tahap 2 (revisi) dan Tahap 3 (rombak guru).
Branch: `nexa/rombak-guru`, basis commit `efe8944` (sama dengan `main` remote aliyalulus).
Tanggal verifikasi: 4 Nov 2026.

## 1. Bukti verifikasi baseline

- `npm run build` → HIJAU (exit 0, total 2.89 MB / 682 kB gzip, "Build complete!").
- Dev server (`npx nuxt dev --port 3100`) + curl:
  - `/` → 200, judul "Kreasi Pantun — Belajar Membuat Pantun"
  - `/masuk` → 200
  - `/fenomena` → 301 ke `/fenomena/` (redirect trailing-slash bawaan Nuxt) → 200
  - `/guru` → 200
  - `/fenomena/bijak-berteknologi` → 200
  - `/fenomena/bijak-berteknologi/kenali` → 200
  - `/karya`, `/beranda` → 200
- Catatan pra-eksis (bukan dari rombak): warning dev "Duplicated imports RimaChoice"
  (composables/useSession.ts vs utils/validatePantun.ts). Tidak menggagalkan build.

## 2. Arsitektur singkat

- Nuxt 3 SPA (`ssr: false`), Tailwind, PWA (`@vite-pwa/nuxt`), Supabase via BFF
  (`server/api/v1/*`) + outbox lokal `kp-outbox-v2` (sinkronisasi push/pull).
- Aturan kunci (wajib dipertahankan): fenomena berurutan 1→8, tahap berurutan
  di dalam fenomena (`composables/useProgresSiswa.ts`: `fenomenaTerbuka`,
  `tahapTerbuka`); kunci jawaban disembunyikan sampai siswa mencoba (hasil
  tampil setelah Periksa/semua terjawab); definisi "pantun benar" satu-satunya
  di `utils/validatePantun.ts` (4 baris, 8–12 suku kata/baris, sajak a-b-a-b);
  tanpa gambar AI di aktivitas pilah; mode demo buka kunci via env
  `NUXT_PUBLIC_DEMO_BEBAS` (default mati).
- Kunci progres: `fenomenaId:tahapId` (mis. `bijak-berteknologi:kenali`).
- Login siswa: kode kelas + nama + no. absen + username + password (`/masuk`).
- Login guru: `/guru`, kode = tanggal hari ini (DDMMYYYY) + kode cadangan env
  `NUXT_PUBLIC_GURU_CODE`; dashboard `/guru/dashboard` membaca tabel Supabase
  `siswa`, `karya`, `fenomena`, `refleksi`.

## 3. Konten baseline: 8 fenomena × 5 tahap 5E

Sumber konten: `data/fenomena.ts` (625 baris). Render tahap:
`pages/fenomena/[id]/[tahap].vue` → Kenali=`components/StimulusTahap.vue`,
Eksplorasi=`components/KuisTahap.vue`, Ekspresikan=`components/EkspresikanTahap.vue`,
Asah=`components/TulisTahap.vue`, Evaluasi=`components/ChecklistTahap.vue`.

| # | Fenomena (id) | Ikon/warna | Kenali | Eksplorasi | Ekspresikan | Asah | Evaluasi |
|---|---|---|---|---|---|---|---|
| 1 | Bijak Berteknologi (`bijak-berteknologi`) | 📱 sky | artikel (UNICEF) + 1 pertanyaan | benar-salah, 4 pernyataan + 3 Kartu Fakta | susun-larik | tulis-kata-kunci (Becak, Kayutangan, Bijak, Kecanduan) | checklist |
| 2 | Cinta Lingkungan (`cinta-lingkungan`) | 🌱 emerald | video sampah + 2 pertanyaan | pilah Organik/Anorganik, 6 item + 3 Kartu Fakta | identifikasi-sampiran-isi, 6 larik | tulis-sampiran (isi disediakan) | checklist |
| 3 | Tolong Menolong (`tolong-menolong`) | 🤝 amber | artikel cerita banjir Raka + 2 pertanyaan | pilih-tindakan, 3 situasi + 3 Kartu Fakta | pasang-rima, 4 pasang | lengkapi-isi (sampiran disediakan) | checklist |
| 4 | Stop Perundungan! (`stop-perundungan`) | 🛡️ rose | gambar poster + 2 pertanyaan | pilah Menyakiti/Tidak menyakiti, 6 item + 3 Kartu Fakta | lengkapi-rumpang, 1 soal | tulis-tantangan, 3 (roda spin) | checklist |
| 5 | Semangat Belajar (`semangat-belajar`) | 📚 violet | gambar foto + 2 pertanyaan | pilah Positif/Negatif, 6 item, Kartu Fakta kosong | hitung-suku-kata, 2 larik | tulis-tantangan, 3 (roda spin) | checklist |
| 6 | Lestarikan Budaya! (`lestarikan-budaya`) | 🎭 orange | gambar kesenian + 2 pertanyaan | kuis, 3 soal + 3 Kartu Fakta | pilih-kata, 2 soal rumpang | tulis-gagasan | checklist |
| 7 | Berbeda Itu Istimewa (`berbeda-itu-istimewa`) | 🌈 pink | video keberagaman + 1 pertanyaan | pilah Sesuai/Tidak sesuai, 5 item (item ke-6 dinonaktifkan per catatan PRD: kunci "tidak sesuai" untuk kerja kelompok perlu ditinjau), Kartu Fakta kosong | pasang-sampiran-isi, 1 sampiran + 3 pilihan isi | tulis-pesan | checklist |
| 8 | Hidup Sehat (`hidup-sehat`) | 🍎 lime | pilih-makanan ke piring (10 makanan) + 2 pertanyaan | benar-salah label Fakta/Mitos, 4 pernyataan + 3 Kartu Fakta | perbaiki-rima, 1 pantun + 2 soal | tulis-mandiri | checklist |

Pola checklist Evaluasi (semua fenomena): (1) tiap baris 8–12 suku kata — dinilai
OTOMATIS dari pantun Asah; (2) sajak a-b-a-b — OTOMATIS; (3) isi memuat
gagasan/pesan tentang fenomena itu; (4) pilihan kata tepat dan indah; plus
kolom refleksi bebas (wajib diisi). Gerbang simpan: semua item terpenuhi.

## 4. File sumber utama

- Konten: `data/fenomena.ts`, `data/rima.ts` (kamus kata berima, satu panel),
  `data/konten.ts`, `data/kotak.ts`, `content/kotak/*` (modul Kotak Kreasi lama).
- Validasi: `utils/validatePantun.ts` (JANGAN DIUBAH — satu-satunya sumber
  definisi pantun benar), `utils/fenomena-ui.ts` (warna/ikon).
- Halaman siswa: `pages/index.vue`, `pages/masuk.vue`, `pages/pilih.vue`,
  `pages/beranda.vue`, `pages/fenomena/index.vue`,
  `pages/fenomena/[id]/index.vue`, `pages/fenomena/[id]/[tahap].vue`,
  `pages/karya.vue` (Galeri Karya — karya siswa dari API), `pages/karyaku.vue`
  (Buku Karyaku), `pages/profil.vue`, `pages/arsip/[run].vue`.
- Halaman guru: `pages/guru.vue`, `pages/guru/index.vue` (login kode),
  `pages/guru/dashboard.vue`, `pages/guru/karya/[id].vue`.
- Modul lama (tidak disentuh rombak): `pages/kotak/*`, `pages/limar/*`.
- State/sinkron: `composables/useSession.ts`, `composables/useAuth.ts`,
  `composables/useProgresSiswa.ts`, `composables/useOutbox.ts`,
  `composables/useSync.ts`, `composables/useKarya.ts`, `composables/useSupabase.ts`.
- BFF: `server/api/v1/auth/*`, `server/api/v1/classes/*`,
  `server/api/v1/guru/*`, `server/api/v1/progress/*`,
  `server/api/v1/sync/*`, `server/api/v1/works/*`.
- Skema: `supabase/schema.sql`, `supabase/schema-v2.sql`,
  `supabase/migrations/002_kotak_refresh.sql`, `supabase/seed.sql`.

## 5. Yang TIDAK berubah di Tahap 1

Tidak ada perubahan kode aplikasi pada Tahap 1 — hanya dokumen ini.
Semua perilaku v2 di atas berlaku penuh sebagai pembanding Tahap 2–3.
