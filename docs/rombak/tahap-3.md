# Tahap 3 — Rombak jadi guru yang mengisi konten (4 Nov 2026)

Hirarki Guru → Judul Pembelajaran → Fenomena → Tahap (dari katalog
template) → Soal/Aktivitas, diimplementasikan di aplikasi Nuxt.
Semua lokal: TANPA push, TANPA deploy, TANPA perubahan Supabase,
TANPA perubahan .env, TANPA secret.

## Rute baru (middleware judul-auth, layout app)

- `/susun-judul/masuk` — gerbang kode guru (publik, TANPA middleware):
  kode = tanggal hari ini (DDMMYYYY) + cadangan NUXT_PUBLIC_GURU_CODE;
  sukses → ke `/susun-judul`; bila sudah authed langsung diarahkan.
- `/susun-judul` — daftar judul guru + kartu Paket Bawaan (Salin & Edit,
  Pratinjau). Tombol "Buat Judul Baru" (1 fenomena kosong, 0 tahap —
  pola prototipe "Mulai dari Kosong").
- `/susun-judul/[id]` — editor judul. Untuk id `bawaan` tampil pesan
  "tidak bisa diedit langsung" + tombol Salin.
- `/susun-judul/[id]/pratinjau` — "Coba sebagai Siswa": daftar fenomena
  + tahap dengan kunci terkunci (mode wajib) / terbuka (mode bebas),
  player tahap, Galeri pratinjau (lencana + karya), reset progres.
- Dashboard guru (`/guru/dashboard`) mendapat kartu tautan ke
  `/susun-judul`.

### Catatan routing: kenapa pindah dari /guru/* (5 Nov 2026)

Verifikasi browser di preview membuktikan halaman /guru/judul TIDAK
PERNAH bisa dibuka — masalah struktural v2, bukan Tahap 3:
pages/guru.vue tidak punya outlet <NuxtPage> DAN memakai middleware
auth-bff, sehingga semua anak /guru/* mewarisi auth-bff (dialihkan ke
/masuk tanpa login akun BFF) dan bahkan setelah login tidak pernah
ter-render, sementara guru-auth memutar buntu ke /guru karena formulir
kode tidak pernah tampil. Perbaikan: area Susun Judul pindah ke rute
mandiri /susun-judul/* dengan gerbang masuk.vue sendiri (tanpa login
akun) + middleware judul-auth sendiri. Auth v2 TIDAK diubah:
pages/guru.vue, middleware/auth-bff.ts, middleware/guru-auth.ts,
pages/guru/index.vue, dan pages/guru/karya/ tidak disentuh; URL
/guru/judul lama ditinggalkan (tidak ada redirect).

## File baru / diubah

- `data/judulGuru.ts` — tipe JudulGuru/FenomenaGuru/TahapGuru,
  katalog TEMPLATE_GURU, `tahapBaru()` (konten mulai KOSONG),
  `fenomenaBaru()`.
- `data/paketBawaan.ts` — konverter konten Tahap 1+2 ke model guru
  (8 fenomena × 5 tahap; Kenali artikel/video/gambar/pilihMakanan;
  Eksplorasi kontainer eksplorasi4; Ekspresikan refleksiApresiasi;
  Asah kontainer tulis2; Evaluasi 10 pernyataan).
- `composables/useJudulGuru.ts` — localStorage `kp-judul-guru`
  (judul) + `kp-judul-progres` (progres pratinjau per
  judul+fenomena+tahap); salin Paket Bawaan; kunci berurutan;
  `fenomenaDikerjakan()` (penghalang hapus → arsip).
- `utils/cekPraTerbit.ts` — validasi murni; error MEMBLOKIR Terbit
  (lihat bawah).
- `components/PemainTahap.vue` — player pratinjau siswa: semua template
  katalog + kontainer (eksplorasi4, tulis2, pilihMakanan); kunci
  tersembunyi sampai Periksa; pola "terbukti" (jawaban benar terkunci,
  yang salah dihapus/dilepas); penanda pernah-salah → cabang Refleksi
  vs Apresiasi; gerbang pantun via cekPantunBenar (+ cekAkhir
  pertanyaan/ajakan); memakai ulang TulisForm + SuplemenCard.
- `components/EditorKonten.vue` — formulir isi per template (dipakai
  editor tahap dan rekursif untuk misi/tugas kontainer); mutasi
  in-place pada objek judul reaktif, disimpan lewat tombol Simpan.
- `pages/susun-judul/index.vue`, `pages/susun-judul/[id].vue` (editor:
  info judul, fenomena, tahap, setting tahap, pratinjau mini per
  tahap, panel Cek Pra-Terbit, aksi Terbit/Tarik/Arsip/Mulai dari
  Kosong), `pages/susun-judul/[id]/pratinjau.vue`,
  `pages/susun-judul/masuk.vue` (gerbang kode, tanpa middleware),
  `middleware/judul-auth.ts` (gerbang ke /susun-judul/masuk).
- `supabase/migrasi-judul-guru.sql` — DDL tabel judul_pembelajaran,
  fenomena_guru, lencana_guru, tahap_guru, butir_tahap, progres_judul.
  TIDAK DITERAPKAN ke database mana pun; tabel lama tidak diubah.
- `pages/guru/dashboard.vue` — kartu tautan ke /susun-judul
  (satu-satunya ubahan file lama).

## Editor: yang bisa dilakukan guru

- Judul: nama, deskripsi, cover (emoji/URL), mode (wajib urut/bebas),
  status (draf/terbit/arsip), kelas yang dipasangi (tambah/hapus).
- Fenomena: nama, deskripsi, ilustrasi (URL), warna, ikon, urutan
  (naik/turun), lencana (nama wajib + pesan). Fenomena yang sudah
  dikerjakan siswa di pratinjau TIDAK bisa dihapus, hanya diarsipkan;
  fenomena arsip tidak tampil di pratinjau & tidak ikut pra-terbit.
- Tahap: pilih template dari katalog (kartu menampilkan susunan
  halaman/layout-nya) → isi kontennya sendiri → setting tahap
  (label 5E, syarat semua/baca, umpan langsung/tunda, bolehUlang).
  Ganti template tersedia lewat pemilih misi (data direset ke kosong).
  Pratinjau mini per tahap memakai player yang sama dengan pratinjau
  penuh.
- Paket Bawaan hanya bisa DISALIN lalu diedit; salinan berstatus draf
  dan menjadi milik guru lokal. Guru hanya mengedit judul miliknya
  (pemilik `guru-lokal`; Paket Bawaan pemilik `sistem`).

## Cek Pra-Terbit (memblokir Terbit bila ada error)

Judul tanpa nama; judul tanpa fenomena aktif; fenomena tanpa tahap;
lencana tanpa nama; per template: tahap tanpa soal, soal tanpa kunci,
pasangan rima kosong/duplikat/kata dipakai dua kali, pantun contoh
tidak valid (cekPantunBenar yang sama dengan Asah — berlaku untuk
pantun refleksi, urutan benar susun, dan pantun rumpang yang sudah
terisi kunci); eksplorasi4 harus tepat 4 misi; tulis2 harus tepat 2
tugas. Peringatan (tidak memblokir): deskripsi judul kosong.

## Keputusan & selisih yang dicatat (untuk koreksi user)

1. **Katalog 17 template, bukan 16.** Brief menyebut 16, tapi file
   prototipe memuat 17 (termasuk "Materi Bebas" yang ditambahkan
   15:02). Semua 17 diimplementasikan; kontainer eksplorasi4/tulis2/
   pilihMakanan TIDAK ada di pemilih (hanya untuk Paket Bawaan).
2. **Pemetaan bentuk revisi → model guru:** pilih-tindakan → kuis
   (situasi → soal, penjelasan → pembahasan; katalog prototipe tidak
   punya pilih-tindakan); benar-salah {pernyataan, penjelasan} →
   {item, pembahasan}; kuis memakai penjelasan/pembahasan bergantian
   (player menerima keduanya). Bentuk lain diteruskan apa adanya.
3. **Bentuk template yang distandardisasi ke bentuk revisi** (bukan
   def() prototipe): pasangKelompok {utama, kelompok, pengecoh};
   kelompokSuku {baris, keranjang}; perbaikiSuku {baris, kataTarget,
   pilihan, kunci, penjelasan}; isiRumpang 2 rumpang {pantun, pilihan,
   kunci:{1,2}, alasan}; tulis mode ditambah tantangan/pertanyaan/
   ajakan/bebas; evaluasi {struktur, kreativitas}.
4. **Default §13 yang dipakai:** judul dipasang ke kelas yang
   tercantum di Info Judul; "sempurna" = semua benar di percobaan
   terakhir, dengan catatan "pernah salah" tetap terlihat di laporan
   guru (pratinjau menyimpan pernahSalah per fenomena); tidak ada
   pemakaian lintas guru (hanya salin); jumlah fenomena/tahap tidak
   dibatasi tapi cek pra-terbit memberi peringatan/error untuk yang
   kosong; guru boleh upload lencana sendiri (kolom ilustrasi/gambar
   tersedia di skema SQL; kartu bergaya tetap fallback) dengan nama
   wajib diisi (error bila kosong).
5. **Suplemen** di pratinjau memakai 8 bagian suplemen bersama
   (SuplemenCard); editor belum menyediakan ubah suplemen per judul
   (kolom `suplemen` sudah disiapkan di skema SQL).
6. **TambahanRima per tugas tulis** (F2/F3) dipertahankan di data
   salinan dan dipakai kamus rima player (via TulisForm); editor
   belum menyediakan input tambahanRima (ditambahkan bila diminta).
7. **Anomali #9 (baru, Tahap 3):** 5 pantun contoh Paket Bawaan tidak
   lolos cekPantunBenar (F2/F3/F5/F6 refleksi soal rima, F6 susun soal
   suku kata) — lihat `docs/rombak/anomali-revisi.md`. Akibatnya
   salinan Paket Bawaan berstatus draf dengan 5 temuan pra-terbit dan
   baru bisa terbit setelah pantun itu diperbaiki. Pratinjau tetap
   bisa dibuka meski draf.

## Verifikasi Tahap 3

- `npm run build` HIJAU (exit 0; "Build complete!"; 2.91 MB / 683 kB
  gzip). String rute baru terverifikasi ada di bundle klien hasil
  build (grep `.output/public/_nuxt/`: "Susun Judul",
  "Coba sebagai Siswa", "Cek Pra-Terbit", "Mulai dari Kosong",
  "susun-judul").
- Perbaikan routing 5 Nov 2026 (pindah ke /susun-judul/*): build
  HIJAU lagi (exit 0; "Build complete!"; 2.91 MB / 683 kB gzip);
  dev server port 3100 + curl: `/susun-judul/masuk` 200,
  `/susun-judul` 200, `/susun-judul/bawaan/pratinjau` 200.
  CATATAN JUJUR: curl hanya membuktikan status HTTP (shell SSR),
  bukan gerbang klien judul-auth (redirect ke /susun-judul/masuk bila
  belum authed) maupun alur formulir kode — itu baru bisa dibuktikan
  lewat klik browser di preview setelah redeploy.
- Skrip uji (esbuild, `/tmp/test-tahap3.mts`): paketBawaan() = 8
  fenomena × 5 tahap dengan template sesuai pemetaan; katalog = 17;
  cekPraTerbit(Paket Bawaan) = 5 error pantun persis (anomali #9);
  judul minimal valid → bisaTerbit true; fenomena tanpa tahap →
  diblokir; pasangan rima duplikat → diblokir.
- Belum terverifikasi (urusan parent): klik browser final di
  /susun-judul (daftar, editor, pratinjau, alur Terbit), viewport HP,
  dan deploy preview. TIDAK ada deploy yang dilakukan.

## Redesain + menu guru + perbaikan rute pratinjau (5 Nov 2026, commit menyusul)

- **Redesain area susun-judul (poles, bukan rebrand)**: hierarki visual,
  label Bahasa Indonesia polos, alur terpandu 5 langkah di daftar (Buat
  judul → Tambah fenomena → Isi tahap → Pratinjau → Terbitkan), status
  terlihat (badge Draf/Terbit/Arsip, jumlah fenomena/tahap, ringkasan
  cek pra-terbit di tiap kartu daftar), aksi utama vs sekunder konsisten,
  mobile-first (tombol Simpan selebar layar di HP). Semua fungsi
  dipertahankan: 17 template, cek pra-terbit yang memblokir Terbit,
  Paket Bawaan hanya-disalin, aturan arsip fenomena yang sudah dikerjakan,
  localStorage (kp-judul-guru/kp-judul-progres).
- **Temuan gaya yang diperbaiki**: kelas `btn-secondary`, `chip`, `badge`,
  dan `input` dipakai luas di area guru tapi TIDAK terdefinisi di mana pun
  — tombol sekunder tampil tanpa gaya. Kini didefinisikan di
  `assets/css/main.css` (@layer components, selaras dengan `.btn-soft`).
- **Perbaikan rute pratinjau (bug terverifikasi browser)**: editor
  `pages/susun-judul/[id].vue` tidak punya `<NuxtPage>`, sehingga anak
  `[id]/pratinjau.vue` tidak pernah ter-render (URL pratinjau menampilkan
  editor lagi). Perbaikan minimal: editor merender `<NuxtPage>` bila rute
  anak aktif (`route.path` berakhir `/pratinjau`), editor bila tidak —
  tanpa memindahkan rute dan tanpa mengubah perilaku editor.
- **Menu guru**: `pages/guru.vue` — entri "Susun Judul" (ikon `edit_note`)
  ditambahkan ke array `menu`; item menu kini mendukung field `to`
  (render NuxtLink bila ada, button bila tidak) di sidebar desktop DAN
  bar atas mobile. `layouts/app.vue` — tautan "Susun Judul" ditambahkan
  ke dropdown cabang guru (setelah Dashboard). Middleware auth-bff,
  logika dashboard, konten tab, dan file auth TIDAK diubah; kartu Susun
  Judul di `pages/guru/dashboard.vue` dibiarkan apa adanya.
- **Shell masuk.vue dibuat generik untuk tahap berikut**: layout, judul,
  penjelasan, dan daftar kemampuan di sekitar formulir sengaja netral,
  dengan komentar penanda BLOK AKSES — tahap berikut (model A: login
  akun guru + data pindah ke database) cukup menukar blok formulir kode
  tanggal itu saja. Model localStorage + gerbang kode tanggal tetap
  berlaku di commit ini.
- **CATATAN VERIFIKASI (penting)**: aplikasi ini `ssr: false` (SPA) —
  curl HANYA mengembalikan app shell yang sama untuk semua rute, jadi
  bukti HTML "COBA SEBAGAI SISWA" lewat curl TIDAK MUNGKIN. Bukti yang
  dipakai: build hijau + struktur rute bersarang + template outlet +
  curl status 200. Konfirmasi klik pratinjau tetap menjadi urusan parent
  lewat verifikasi browser setelah redeploy.
