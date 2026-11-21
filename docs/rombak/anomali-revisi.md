# Anomali Dokumen Revisi — Pilihan Implementasi Tahap 2

Sumber: `KREASI_PANTUN_KONSEP_BARU.docx` + `Kartu_Apresiasi_dan_Lencana.html`
(3 Nov 2026). Setiap anomali di bawah ini BELUM diputuskan user; kolom
"Pilihan implementasi" adalah pembacaan yang dipakai di kode Tahap 2 dan
siap dikoreksi — tidak ada yang dibetulkan diam-diam.

## 1. Checklist Asah item 3: "keberagaman dan toleransi" di semua fenomena

- Temuan: di SEMUA fenomena, checklist Asah item 3 tertulis
  "Isi pantunku memuat gagasan/pesan tentang gagasan/pesan tentang fenomena
  keberagaman dan toleransi." — bahkan untuk F1 (teknologi) sampai F8
  (hidup sehat). Pola baseline v2: item 3 menyebut fenomena masing-masing.
- Pilihan implementasi: item 3 memakai nama fenomena masing-masing
  (`Isi pantunku memuat gagasan/pesan tentang fenomena <nama>`), mengikuti
  pola baseline. Alasan: teks dokumen tampak tersalin dari F7 tanpa
  disesuaikan; menilai pantun teknologi dengan tolok ukur toleransi
  adalah kesalahan penilaian.
- File: `data/revisi.ts` → `checklistAsah()`.

## 2. Misi 2 F2/F3 kemungkinan tertukar temanya

- Temuan: F2 (Cinta Lingkungan) Misi 2 pantunnya bertema tolong-menolong
  ("Bantu sesama dengan ringan / Hati pun hangat karena berbagi"), dan
  F3 (Tolong Menolong) Misi 2 pantunnya bertema lingkungan
  ("Rawat bumi sepenuh hati / Agar lestari sepanjang zaman").
- Pilihan implementasi: dipertahankan APA ADANYA sesuai dokumen (tidak
  ditukar diam-diam). Alasan: menukar konten penulis tanpa konfirmasi
  berisiko lebih besar daripada menampilkannya; anomali ini paling tepat
  diputuskan penulis dokumen. Bila user mengonfirmasi tertukar, cukup
  tukar blok `misi[1]` F2 ↔ F3 di `data/revisi.ts`.
- File: `data/revisi.ts` (komentar ANOMALI #2 di kedua misi).

## 3. F7 Misi 1 item 6: kunci "tidak sesuai" diragukan

- Temuan: dokumen F7 Misi 1 memuat 6 sikap, item ke-6 "Kerja kelompok
  bersama semua teman" berkunci "tidak sesuai". Catatan PRD baseline
  sudah menonaktifkan item ini ("kunci sumber 'tidak sesuai' untuk kerja
  kelompok perlu ditinjau; dinonaktifkan sementara").
- Pilihan implementasi: item ke-6 TIDAK dimasukkan (Misi 1 F7 berisi 5
  sikap, sama seperti baseline). Alasan: menilai siswa salah atas kunci
  yang diragukan akan merusak gerbang "pernah salah" (siswa bisa masuk
  Ruang Refleksi karena satu kunci yang diperdebatkan).
- File: `data/revisi.ts` (komentar ANOMALI #3 di Misi 1 F7).

## 4. F8 Asah bertentangan internal: ajakan vs pertanyaan

- Temuan: deskripsi F8 Asah berbunyi "baris terakhir berupa ajakan",
  tetapi baris perintahnya berbunyi "Buat pantun berupa pertanyaan."
  (perintah yang sama persis dengan F7 Asah).
- Pilihan implementasi: dipakai AJAKAN, sesuai deskripsi.
  Alasan: deskripsi menjelaskan jenis tugasnya; perintah tampak tersalin
  dari F7. Pemeriksaan ajakan bersifat lunak (peringatan, bukan gerbang
  keras — deteksi ajakan itu fuzzy), sedangkan F7 pertanyaan diperiksa
  keras (baris terakhir harus berakhiran "?").
- File: `data/revisi.ts` (komentar ANOMALI #4 di Asah F8),
  `components/AsahDuaTugas.vue`.

## 5. Teks motivasi F7 menyebut "fenomena terakhir"

- Temuan: Rapor F7 memakai kalimat "...coba tantangan pada fenomena
  terakhir." — padahal F7 bukan fenomena terakhir (F8 yang terakhir,
  dan teks F8 memang khusus akhir perjalanan).
- Pilihan implementasi: F7 memakai teks motivasi STANDAR (sama seperti
  F1–F6: "...coba tantangan pada fenomena selanjutnya. Siapa tahu,
  lencana berikutnya berhasil kamu dapatkan!"). F8 memakai teks khusus
  akhir perjalanan dari dokumen.
- File: `data/revisi.ts` (`MOTIVASI_STANDAR`, `MOTIVASI_TERAKHIR`).

## 6. Definisi "kesalahan" untuk percabangan Refleksi/Apresiasi

- Temuan: dokumen hanya menulis "melakukan kesalahan" vs "tidak
  melakukan kesalahan sama sekali" di Eksplorasi, tanpa mendefinisikan
  kesalahan (jawaban salah saat menjawab? saat memeriksa? percobaan
  yang diperbaiki?).
- Pilihan implementasi: "pernah salah" = pernah ada pemeriksaan/
  penyelesaian misi yang hasilnya belum semua benar (tombol Periksa
  menemukan jawaban salah, atau penyelesaian pilah/kelompok yang belum
  semua benar). Jawaban yang diperbaiki SEBELUM Periksa tidak dihitung
  salah. Tanpa penanda (progres lama pra-revisi): gerbang default ke
  Ruang Refleksi — lencana tidak diberikan tanpa bukti "tanpa pernah
  salah".
- File: `composables/usePernahSalah.ts`, `components/MisiEksplorasi.vue`.

## 7. Lencana sebagai gambar di kartu vs kartu vs aset terpisah

- Temuan: dokumen revisi menautkan lencana ke berkas Drive (gambar),
  dan file HTML Kartu Apresiasi menampilkan kartu bergaya (bukan aset
  gambar lencana yang bisa diunduh andal). Tidak ada berkas gambar
  lencana yang diserahkan bersama dokumen.
- Pilihan implementasi: lencana dirender sebagai KARTU bergaya
  (nama lencana + pesan apresiasi + ★★★★★), tanpa dependensi gambar
  eksternal dan tanpa gambar AI (aturan dosen tetap berlaku).
  Bila user menyerahkan berkas gambar lencana, kartu bisa ditambah
  gambar tanpa mengubah logika.
- File: `data/lencana.ts`, `components/CabangEkspresikan.vue`,
  `pages/karya.vue` (Galeri Karya).
- **Update 17 Nov 2026 — syarat terpenuhi, gambar dipakai**: user menunjuk
  gambar lencana di aplikasi masih emoji 🏅 dan meminta disesuaikan dengan
  yang dikirim. Berkas gambar lencana berhasil diunduh dari tautan Drive di
  dokumen revisi (lembar PNG 1536×1024 berisi 8 badge) dan disimpan di
  `~/workspace/user/files/kreasi-pantun-gambar/lencana-8-badge.png`;
  dipotong jadi 8 PNG berlatar transparan di `public/lencana/`
  (`<fenomenaId>.png`). Kartu lencana kini menampilkan gambar asli per
  fenomena (Ruang Apresiasi, Rapor, Galeri Lencana) — logika tidak berubah,
  hanya `data/lencana.ts` mendapat kolom `gambar`. Gambar-gambar ini berkas
  milik user dari dokumennya sendiri, bukan gambar AI buatan asisten.

## 8. Kata tambahan kamus rima F3 (rima -ong/-li) tidak dirinci

- Temuan: dokumen F3 Asah hanya menulis "tambahkan kata dengan rima -ong"
  dan "tambahkan kata dengan rima -li" tanpa daftar kata (berbeda dengan
  F2 yang menyebut kata "lingkungan" dan "lestari" secara eksplisit).
- Pilihan implementasi: -ong ditambah [tolong, gotong, kosong]; -li
  ditambah [peduli, kembali, mandiri] (kelompok -li baru, karena belum
  ada di kamus). Kata-kata ini interpretasi pelaksana, bukan dari
  dokumen — siap diganti bila user memberi daftar resmi.
- File: `data/revisi.ts` (Asah F3 → `tambahanRima`).

## 9. Pantun contoh dokumen tidak lolos cekPantunBenar (ditemukan Tahap 3)

- Temuan (dites dengan `utils/validatePantun.ts` persis, bukan hitung
  manual): 5 pantun contoh Paket Bawaan TIDAK valid menurut definisi
  "pantun benar" aplikasi (4 baris, 8–12 suku kata, sajak a-b-a-b
  dengan `bunyiAkhir` = gugus vokal terakhir + konsonan akhir):
  - F2 refleksi: sajak akhir an/ang/ian/ang — "dahan" (an) vs
    "kepedulian" (ian) dianggap beda oleh penghitung.
  - F3 refleksi: am/i/iam/i — "kolam" (am) vs "diam" (iam) beda.
  - F5 refleksi: an/u/ian/u — "hutan" (an) vs "impian" (ian) beda.
  - F6 refleksi: an/ar/ian/ar — "rotan" (an) vs "kesenian" (ian) beda.
  - F6 susun-benar: baris 4 "Semangat lestarikan semoga tak surut"
    = 13 suku kata (juga 13 secara manual), di luar 8–12.
  Akarnya: definisi rima dokumen ("keluarga -an") lebih longgar dari
  definisi penghitung aplikasi (gugus vokal terakhir persis).
- Dampak Tahap 3: Cek Pra-Terbit MEMBLOKIR terbit salinan Paket Bawaan
  sampai 5 pantun ini diperbaiki — itu perilaku yang benar dari cek
  tersebut, bukan bug cek. Pratinjau "Coba sebagai Siswa" tetap bisa
  dibuka meski status masih draf.
- Pilihan implementasi: cek diterapkan apa adanya (tidak dilonggarkan
  khusus Paket Bawaan, karena akan menyembunyikan ketidaksesuaian
  definisi). Perbaikan isi pantun MENUNGGU user/penulis: ganti kata
  akhir yang bermasalah (mis. "kepedulian" → kata berakhiran -an murni)
  atau putuskan definisi rima mana yang berlaku.
- File: `utils/cekPraTerbit.ts` (cekPantun), `data/paketBawaan.ts`.
