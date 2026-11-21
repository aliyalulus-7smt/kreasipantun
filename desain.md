# Desain — Kreasi Pantun (Brief untuk Google Stitch)

**Arah desain:** *Colorful Clean* — cerah dan penuh warna, tapi bersih, rapi, dan lapang. Dunia anak yang riang tanpa terasa ramai/berantakan.
**Acuan produk:** lihat `prd.md` (struktur 8 fenomena × 5 tahap, peran siswa/guru).

---

## 1. Prinsip Desain

1. **Mobile-first untuk siswa** — dirancang sebagai PWA di ponsel (lebar 375–430px): satu kolom, kartu besar, target sentuh ≥ 44px, navigasi bawah (bottom bar) yang selalu terjangkau jempol.
2. **Dashboard guru menyesuaikan** — di desktop tampil lebar dengan sidebar + tabel/matrik progres + grafik; bahasa visualnya sama dengan sisi siswa (kartu membulat, warna yang sama), hanya kepadatan informasinya lebih tinggi. Di ponsel guru tetap terbaca sebagai kartu bertumpuk.
3. **Warna = penanda belajar** — setiap fenomena punya warna identitasnya sendiri; warna tahap konsisten (Kenali sky, Eksplorasi teal/hijau, Ekspresikan violet, Asah amber, Evaluasi emerald). Status selalu berkode warna + ikon: terkunci (abu + 🔒), aktif (warna fenomena), selesai (emerald + ✓).
4. **Bersih di atas segalanya** — latar terang hangat (putih krem #FFFBF3), ruang kosong lega, bayangan lembut, sudut membulat besar (16–24px), maksimal satu aksen kuat per kartu.
5. **Riang tapi terbaca** — tipografi bulat ramah anak, kalimat pendek Bahasa Indonesia, emoji dipakai seperlunya sebagai ikon pendukung (bukan pengganti label).

## 2. Sistem Warna

| Peran | Warna |
|---|---|
| Latar | #FFFBF3 (krem hangat) · permukaan kartu #FFFFFF |
| Teks utama | #1F2A37 (slate-800) · teks sekunder #64748B |
| Primer (aksi utama) | Sky #0EA5E9 → gradasi lembut ke #38BDF8 |
| Sukses/selesai | Emerald #10B981 |
| Perhatian/salah | Rose #F43F5E (lembut, tidak menghakimi) |
| **Fenomena** | 1 Bijak Berteknologi sky #38BDF8 · 2 Cinta Lingkungan emerald #34D399 · 3 Tolong Menolong amber #FBBF24 · 4 Stop Perundungan rose #FB7185 · 5 Semangat Belajar violet #A78BFA · 6 Lestarikan Budaya orange #FB923C · 7 Berbeda Itu Istimewa pink #F472B6 · 8 Hidup Sehat lime #A3E635 |

## 3. Tipografi & Bentuk

- **Display/judul:** "Baloo 2" (bulat, ceria) — judul halaman, angka besar, label tahap.
- **Isi:** "Nunito" — teks bacaan, tombol, formulir.
- Radius: kartu 20–24px, tombol 14–16px (pill untuk chip/pilihan).
- Bayangan: lembut & berwarna samar (`0 8px 24px rgba(31,42,55,.08)`), tanpa garis tepi keras kecuali status.

## 4. Layar yang Diminta (untuk digenerate di Stitch)

### Siswa — PWA Mobile (prioritas utama)

1. **Masuk & Daftar** — logo + maskot sederhana, pilihan tab Masuk/Daftar, kolom username & kata sandi besar, tombol primer penuh; tautan gabung kelas berkode untuk siswa baru.
2. **Beranda — Peta Fenomena** — sapaan siswa + ringkasan progres (cincin/bar progres total), daftar vertikal 8 kartu fenomena: ikon, nama, warna identitas, progres "3/5 tahap", keadaan terkunci tampil abu dengan gembok; fenomena aktif menonjol.
3. **Detail Fenomena — Jejak 5 Tahap** — header berwarna fenomena, jalur tahap vertikal (stepper) dengan status selesai/aktif/terkunci, tombol "Lanjut" ke tahap aktif; di dasar: kartu "Arsip Putaran" bila 40/40 (untuk desain cukup tampilkan varian normal).
4. **Tahap Kenali (artikel)** — judul cerita **di tengah & tebal**, isi bacaan nyaman dibaca, kartu pertanyaan pemantik, kolom tanggapan, tombol Simpan besar di bawah.
5. **Tahap Eksplorasi (pilah tempat sampah)** — dua wadah besar bergaya tempat sampah (tutup + label Organik/Anorganik berwarna), chip barang bergambar (kantong plastik, kulit pisang, botol plastik, daun kering, sisa nasi, kaleng bekas), di bawahnya Kartu Fakta (kartu bolak-balik), tombol Simpan **paling bawah**.
6. **Tahap Ekspresikan (pasang rima)** — dua kolom papan kayu **cerah** dihubungkan garis tali, papan terpilih terangkat dengan outline warna; status pasangan di bawah.
7. **Tahap Asah (tulis pantun)** — kartu perintah + chip kata kunci, 4 kolom baris pantun berlabel Sampiran (1–2) & Isi (3–4), roda spin tantangan (varian), kartu **Kamus Kata Berima** yang bisa dibuka-tutup: pilihan akhiran + kata per kategori (benda/sifat/kerja).
8. **Tahap Evaluasi** — daftar periksa dengan lencana "🤖 Otomatis" untuk item suku kata & sajak beserta rincian hasil analisisnya, kolom refleksi wajib, **kotak validasi merah muda** yang merinci kekurangan, tombol Simpan nonaktif (abu) vs aktif (emerald) — tampilkan kedua keadaan.
9. **Profil Siswa** — avatar/ikon, nama, kelas, cincin progres total, daftar putaran arsip, tombol "Ulangi dari Awal" (dengan gaya hati-hati), tombol keluar.

### Guru — Dashboard (desktop, menyesuaikan ke tablet/ponsel)

10. **Dashboard Guru** — sidebar kiri (logo, menu: Dashboard, Kelas, Siswa, Karya), header sapaan; kartu statistik (siswa, rata-rata progres, fenomena terlaris dikerjakan), grafik batang progres per fenomena, daftar kelas ringkas.
11. **Progres Kelas (matriks)** — tabel siswa × 8 fenomena dengan sel berwarna status 5 tahap (titik-titik progres), filter kelas, pencarian siswa; di layar sempit berubah menjadi kartu per siswa.
12. **Karya Siswa** — daftar pantun hasil Asah per siswa (kartu pantun 4 baris) dengan label fenomena & status evaluasinya, siap dibaca guru.

### Varian Model per Tahap (wajib ada — hasil audit aplikasi)

Model aktivitas berbeda antar fenomena (lihat peta model di `prd.md` §3.2), jadi selain 12 layar dasar di atas, setiap model berikut butuh layar sendiri dengan bahasa visual yang sama:

- **Kenali:** Video (pemutar YouTube 16:9) · Gambar/Poster besar · Pilih Makanan ke Piring (grid 10 makanan → area "Piringku" → Periksa Piringku)
- **Eksplorasi:** Benar/Salah (pernyataan + dua tombol besar; varian Hidup Sehat berlabel Mitos/Fakta) · Pilih Tindakan (kartu skenario + pilihan tindakan) · Kuis Pilihan Ganda (soal + pilihan A–D)
- **Ekspresikan:** Susun Larik (4 kartu teracak → slot bernomor) · Identifikasi Sampiran/Isi (6 larik, hasil tampil setelah semua dijawab) · Lengkapi Rumpang (satu baris kosong + chip pengganti) · Hitung Suku Kata (kolom angka per baris) · Pilih Kata (kata kosong + chip kata) · Pasang Sampiran–Isi (dua kolom pasangan bait) · Perbaiki Rima (pilih baris perusak pola a-b-a-b)
- **Asah:** Roda Spin tantangan (roda putar besar, hanya 1× putar, kartu hasil tantangan) · Sampiran Diberi (2 baris terkunci, tulis isi) · Lengkapi Isi · Tulis dari Gagasan · Tulis dari Pesan · Tulis Mandiri (tanpa pemicu)

Total keluaran desain: **31 layar** (12 dasar + 19 varian model).

## 5. Komponen & Keadaan yang Harus Konsisten

- **Kartu tahap**: tiga keadaan (terkunci/aktif/selesai) dengan ikon & warna status yang sama di semua layar.
- **Tombol**: primer (gradasi sky), sukses (emerald), lembut (permukaan putih + tepi), nonaktif (abu, tidak bisa ditekan) — gaya fokus jelas.
- **Chip pilihan jawaban**: netral → terpilih (isian warna tahap) → benar (emerald) / salah (rose) setelah pemeriksaan.
- **Indikator progres**: bar progres membulat + label pecahan (mis. "3/5 tahap", "65%").
- **Umpan balik**: kartu sukses emerald muda 🎉, kotak validasi rose muda berisi daftar kekurangan berbahasa anak, animasi sedih yang bersahabat (digambarkan sebagai keadaan statis pada mockup).
- **Navigasi siswa**: bottom bar 4–5 ikon (Beranda, Fenomena, Karya/Arsip, Profil) + header ringkas berisi logo & tombol suara/profil.

## 6. Yang Harus Dihindari

- Latar gelap / tema "malam"; warna neon menyilaukan; lebih dari dua aksen kuat dalam satu kartu.
- Tabel padat di sisi siswa; teks kecil < 13px; tombol lebih kecil dari 44px.
- Ilustrasi bergaya berbeda-beda antar layar — satu gaya ilustrasi datar (flat) yang konsisten, palet mengikuti §2.

## 7. Keluaran yang Diharapkan dari Stitch

- 31 layar sesuai §4 (12 dasar: 9 mobile siswa + 3 desktop guru; ditambah 19 layar varian model per tahap), satu project bernama **"Kreasi Pantun — Colorful Clean"**.
- Setiap layar memakai nama & label Bahasa Indonesia sesuai PRD (nama fenomena dan tahap persis seperti di `prd.md`).
- Hasil desain ditinjau dulu oleh pemilik produk sebelum diterapkan ke aplikasi.
