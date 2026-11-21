# PRD — Kreasi Pantun

**Produk:** Kreasi Pantun — aplikasi web (PWA) pembelajaran menulis pantun berbahasa Indonesia untuk siswa sekolah.
**Versi dokumen:** 1.0 — 23 Oktober 2026
**Status produk:** v2 sudah berjalan (preview), dokumen ini menjadi acuan pengembangan & redesain berikutnya.

---

## 1. Latar Belakang & Tujuan

Siswa belajar pantun bukan dengan menghafal teori, melainkan dengan **mengalami proses mencipta**: mengenal fenomena, mengeksplorasi contoh, mengekspresikan pemahaman, mengasah kreativitas menulis, lalu mengevaluasi karyanya sendiri. Kreasi Pantun mengemas proses itu menjadi perjalanan 8 fenomena × 5 tahap yang wajib ditempuh berurutan, dengan permainan di setiap tahap dan penilaian otomatis untuk kaidah pantun (8–12 suku kata per baris, sajak a-b-a-b).

**Tujuan produk:**
1. Siswa mampu menulis pantun utuh yang memenuhi kaidah (jumlah suku kata & pola sajak) dan memuat pesan sesuai tema fenomena.
2. Guru dapat memantau progres dan karya seluruh siswa kelasnya tanpa memeriksa satu per satu secara manual.
3. Pengalaman belajar terasa seperti bermain: penuh warna, umpan balik seketika, dan perayaan kecil di setiap keberhasilan.

**Bukan tujuan (non-goals):** aplikasi native (cukup PWA), penilaian esai otomatis oleh AI, forum/diskusi antar siswa, dan pembayaran.

## 2. Pengguna & Peran

| Peran | Deskripsi | Akses utama |
|---|---|---|
| **Siswa** | Peserta didik yang belajar menulis pantun | Beranda/peta fenomena, 5 tahap per fenomena, profil, arsip putaran |
| **Guru** | Pengajar yang mengelola kelas | Dashboard guru, daftar kelas & siswa, progres per siswa/tahap, karya siswa |
| **Super Admin** | Pengelola sistem | Kode akses guru, pengelolaan akun & data master (dasar) |

Autentikasi: username + kata sandi (tanpa email), sesi aman berbasis cookie. Siswa bergabung ke kelas dengan **kode kelas 6 karakter** yang dibagikan guru.

## 3. Struktur Pembelajaran

### 3.1 Delapan Fenomena (berurutan, terkunci)

1. 📱 Bijak Berteknologi (sky) · 2. 🌱 Cinta Lingkungan (emerald) · 3. 🤝 Tolong Menolong (amber) · 4. 🛡️ Stop Perundungan (rose) · 5. 📚 Semangat Belajar (violet) · 6. 🎭 Lestarikan Budaya (orange) · 7. 🌈 Berbeda Itu Istimewa (pink) · 8. 🍎 Hidup Sehat (lime)

Fenomena berikutnya **hanya terbuka bila kelima tahap fenomena sebelumnya selesai**. Di dalam fenomena, tahap juga berurutan.

### 3.2 Lima Tahap (tetap di semua fenomena)

| # | Tahap | Tujuan | Bentuk aktivitas (bervariasi per fenomena) |
|---|---|---|---|
| 1 | **Kenali Fenomena** | Mengenal topik lewat stimulus | Artikel/cerita (judul di tengah & tebal), video YouTube (autoplay tanpa suara), foto, atau aktivitas pilih-makanan-ke-piring (Hidup Sehat); ditutup pertanyaan pemantik + tanggapan tertulis **wajib** |
| 2 | **Eksplorasi Fenomena** | Menguji pemahaman awal | Benar/Salah (khusus Hidup Sehat berlabel **Mitos/Fakta**), pilah kelompok model **tempat sampah** (wadah berlabel, tutup beranimasi terbuka, daftar isi terlihat, ikon SVG per barang), kuis pilihan, pilih-tindakan. Alur: jawab semua → **Periksa** → perbaiki yang salah sampai semua benar → **Kartu Fakta** (kartu bolak-balik) terbuka → tombol **Simpan di bawah Kartu Fakta** |
| 3 | **Ekspresikan Pengetahuan** | Menerapkan konsep pantun | Susun larik (selalu acak), identifikasi sampiran/isi (urutan & posisi tombol **diacak**, hasil baru tampil setelah **semua** dijawab), pasang rima papan kayu **cerah** + tali rami (posisi acak), hitung suku kata, lengkapi rumpang, pasang sampiran-isi, perbaiki rima. Simpan hanya bila **semua jawaban benar** |
| 4 | **Asah Kreativitas** | Menulis pantun sendiri | Tulis 4 baris pantun berdasarkan kata kunci / gagasan / pesan / sampiran-isi yang disediakan / tantangan **roda spin (hanya 1× putar)** / mandiri. Bantuan: **Kamus Kata Berima** (30 kelompok akhiran, kata benda/sifat/kerja; klik kata untuk menyisipkan ke baris) |
| 5 | **Evaluasi Karya** | Refleksi diri terstruktur | Checklist: 2 item **otomatis** dari pantun Asah (suku kata 8–12 per baris & sajak a-b-a-b — tidak bisa dicentang manual) + item manual per fenomena + **refleksi wajib diisi**. Tombol lanjut **terkunci** sampai semua tercentang & refleksi terisi; kotak validasi merinci bagian yang masih salah dalam bahasa siswa |

**Peta model aktivitas per fenomena** (hasil audit data aplikasi — model berbeda antar fenomena, bukan satu model seragam):

| Fenomena | Kenali | Eksplorasi | Ekspresikan | Asah |
|---|---|---|---|---|
| Bijak Berteknologi | Artikel | Benar/Salah | Susun larik | Kata kunci |
| Cinta Lingkungan | Video | Pilah tempat sampah | Identifikasi sampiran/isi | Sampiran diberi |
| Tolong Menolong | Artikel | Pilih tindakan | Pasang rima | Lengkapi isi |
| Stop Perundungan | Gambar/poster | Pilah tempat sampah | Lengkapi rumpang | Roda spin (tantangan) |
| Semangat Belajar | Gambar | Pilah tempat sampah | Hitung suku kata | Roda spin (tantangan) |
| Lestarikan Budaya | Gambar | Kuis pilihan ganda | Pilih kata | Gagasan |
| Berbeda Itu Istimewa | Video | Pilah tempat sampah | Pasang sampiran–isi | Pesan |
| Hidup Sehat | Pilih makanan ke piring | Benar/Salah (label **Mitos/Fakta**) | Perbaiki rima | Mandiri |

Evaluasi memakai satu model seragam (checklist + refleksi) di semua fenomena. Total model yang harus didukung desain & aplikasi: Kenali 4 · Eksplorasi 4 · Ekspresikan 8 · Asah 7 · Evaluasi 1.

### 3.3 Mekanika pendamping

- **Mode Ubah Jawaban**: tahap yang selesai tampil baca-saja dengan tombol Ubah; menyimpan perubahan menimpa versi server (tanpa perayaan ulang).
- **Arsip Putaran**: setelah 40/40 tahap tuntas, siswa dapat "Ulangi dari Awal" — progres aktif disalin menjadi arsip putaran (hanya-baca di halaman Arsip) dan perjalanan dimulai lagi dari nol.
- **Perayaan**: confetti setiap tahap selesai (lebih besar di Evaluasi) + lanjut otomatis ke tahap/fenomena berikutnya.
- **Sinkronisasi**: jawaban tersimpan di perangkat (outbox) lalu disinkronkan ke server (push/pull, konflik versi ditangani server); progres tidak hilang saat ganti perangkat setelah login.
- **Animasi pendukung**: animasi "sedih" saat jawaban lengkap tapi masih ada yang salah — mendorong mencoba lagi, bukan menghukum.

## 4. Dashboard Guru

- Ringkasan: jumlah siswa, distribusi progres (berapa siswa di tiap fenomena), aktivitas terbaru.
- Daftar siswa per kelas + progres per tahap (matriks 8 fenomena × 5 tahap) dan skor.
- Karya pantun siswa (dari tahap Asah) untuk dibaca/dinilai guru.
- Akses guru memakai kode guru; super admin mengelola kode & akun.

## 5. Kebutuhan Fungsional (ringkas per modul)

| Modul | Kebutuhan kunci |
|---|---|
| Auth & sesi | Login/logout, sesi cookie aman, pemulihan sesi saat aplikasi dibuka ulang |
| Kelas | Buat kelas, kode gabung 6 karakter, daftar anggota |
| Progres | Kunci berurutan fenomena & tahap ditegakkan di klien dan divalidasi server saat simpan |
| Aktivitas | Semua tipe aktivitas pada §3.2 dapat diisi, diperiksa, disimpan, dan dibuka ulang (prefill jawaban tersimpan) |
| Evaluasi | Penilaian otomatis suku kata (algoritma hitung suku kata Bahasa Indonesia) & bunyi akhir untuk pola a-b-a-b; gerbang kelengkapan sebelum fenomena berikutnya terbuka |
| Arsip | Reset berarsip (putaran), arsip hanya-baca, progres aktif bersih setelah reset |
| Guru | Agregasi progres kelas akurat dari data progres server |

## 6. Kebutuhan Non-Fungsional

- **Platform**: PWA — dapat dipasang di layar utama, mobile-first untuk siswa; dashboard guru responsif (nyaman di desktop & tablet).
- **Kinerja**: halaman tahap terbuka < 2 detik di jaringan sekolah umum; aset statis ter-cache service worker.
- **Bahasa**: seluruh antarmuka Bahasa Indonesia; istilah teknis kode dalam Bahasa Inggris.
- **Aksesibilitas dasar**: target sentuh ≥ 44px, kontras teks memadai, animasi menghormati `prefers-reduced-motion`.
- **Data**: jawaban & progres siswa tersimpan persisten di server (selama fase pengembangan, data hasil uji coba TIDAK dihapus sampai ada aba-aba resmi go-live).
- **Keamanan**: kata sandi ter-hash, kredensial layanan hanya lewat environment, tidak ada kunci jawaban yang tampil sebelum siswa menyelesaikan aktivitasnya.

## 7. Metrik Keberhasilan

- ≥ 80% siswa menyelesaikan minimal 1 fenomena penuh dalam 2 sesi pembelajaran.
- 100% pantun yang lolos tahap Evaluasi memenuhi kaidah suku kata & sajak (dijamin gerbang otomatis).
- Guru dapat melihat progres satu kelas penuh dalam < 1 menit dari membuka dashboard.

## 8. Batasan & Asumsi

- Satu aplikasi web untuk semua peran (rute & tampilan menyesuaikan peran).
- Konten 8 fenomena × 5 tahap bersifat tetap (dikelola lewat data aplikasi, bukan CMS) pada versi ini.
- Video Kenali memakai embed YouTube (autoplay selalu tanpa suara mengikuti kebijakan browser).
