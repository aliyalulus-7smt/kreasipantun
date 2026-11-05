# Data Per Guru (Model A: Akun + Database)

Tahap lanjutan rombak guru: data susun-judul pindah dari localStorage
per perangkat menjadi milik akun guru di database. Tiap guru melihat dan
mengubah HANYA judulnya sendiri, dari perangkat mana saja.

## Yang berubah

- Gerbang: `pages/susun-judul/masuk.vue` menjadi login akun guru
  (username + password via `useAuth`), bukan kode tanggal. Middleware baru
  `middleware/guru-susun.ts` (login + role `guru`) menggantikan
  `middleware/judul-auth.ts` (dihapus) di semua halaman susun-judul.
  Gerbang kode tanggal untuk susun-judul DIHAPUS. Middleware `auth-bff`,
  panel guru, dan alur siswa TIDAK diubah.
- Sumber data: `composables/useJudulGuru.ts` memakai API; localStorage
  hanya untuk progres pratinjau (`kp-judul-progres`) dan impor satu kali.
- Paket Bawaan tetap built-in (`data/paketBawaan.ts`), tidak pernah ditulis
  ke database; salinannya dibuat lewat `POST /api/v1/judul`.

## API (`server/api/v1/judul/*`)

Pola mengikuti endpoint BFF yang sudah ada (`server/utils/db.ts` +
`server/utils/session.ts`). Util bersama: `server/utils/judul.ts`.

| Endpoint | Fungsi | Cek kepemilikan |
|---|---|---|
| `GET /api/v1/judul` | Daftar judul milik guru yang login (dokumen lengkap) | `guru_id = user.id` dari sesi |
| `POST /api/v1/judul` | Buat judul baru | `guru_id` SELALU dari sesi, bukan body |
| `GET /api/v1/judul/[id]` | Baca satu judul | Baris ada DAN `guru_id = user.id`, else 404 |
| `PUT /api/v1/judul/[id]` | Ganti penuh satu judul | Sama; id bukan UUID → 404 |
| `DELETE /api/v1/judul/[id]` | Hapus judul (anak cascade) | Sama |

Semua endpoint menolak 403 `Hanya guru.` bila belum login atau role bukan
`guru` (akun siswa tidak bisa mengakses/mengubah judul guru). Id judul
bukan UUID (mis. `bawaan`) dijawab 404, bukan 500. Jawaban 404 dipakai
untuk "tidak ada" maupun "bukan milik" supaya keberadaan judul guru lain
tidak bisa diintip.

Validasi server (`validasiDokumen`): nama judul/fenomena/tahap wajib,
enum mode/status/syarat/umpan diperiksa, batas jumlah (50 fenomena,
100 tahap per fenomena) dan panjang teks diperiksa, field
id/pemilik/bawaan/timestamp dari client diabaikan. Pada jalur buat,
semua id dibangkitkan server; pada jalur ubah, id UUID yang valid
dipakai ulang supaya id stabil antar simpan (editor memilih ulang
berdasar indeks bila id anak berubah).

Gerbang Terbit server (`assertBisaTerbit`): dokumen yang hendak berstatus
`terbit` HARUS lolos `cekPraTerbit` yang sama dengan UI; draf/arsip boleh
disimpan belum lengkap. Ini backstop dari tombol Terbit di editor.

Tulis anak bersifat ganti-penuh: anak lama dihapus lalu anak baru ditulis
(urutan = urutan array). Bila penulisan gagal di tengah jalan, buat
membersihkan baris judulnya; ubah memulihkan sebaik mungkin dari cadangan
yang dibaca sebelum tulis. `butir_tahap` sengaja tidak ditulis (opsional;
sumber kebenaran tetap `tahap_guru.data`). `progres_judul` tidak dipakai
API ini (progres pratinjau tetap lokal).

## Impor satu kali (localStorage → akun)

Saat daftar pertama dimuat dan localStorage masih punya judul lokal lama
(kunci `kp-judul-guru`), tiap judul di-POST ke akun guru, lalu dihapus
dari lokal per judul yang berhasil. Judul berstatus terbit yang ditolak
gerbang pra-terbit server diimpor sebagai draf. Judul yang gagal diimpor
DIBIARKAN di lokal (dicoba lagi saat login berikutnya). Bila daftar lokal
kosong, kunci lokal dihapus. `ambilJudul` juga punya fallback: id yang
404 di server tapi ada di lokal akan diimpor lalu dikembalikan (tautan
dalam dari sesi lama). Progres pratinjau lokal memakai id lama sehingga
tidak ikut pindah (progres pratinjau bersifat sementara per perangkat).

## Migrasi database — BELUM diterapkan dari VM ini

File `supabase/migrasi-judul-guru.sql` HANYA membuat tabel baru
(`judul_pembelajaran`, `fenomena_guru`, `lencana_guru`, `tahap_guru`,
`butir_tahap`, `progres_judul`) + indeks; tabel yang sudah ada TIDAK
diubah. Penerapan dari VM ini TIDAK dilakukan karena kredensial database
tidak tersedia di sesi ini (tidak ada `.env`, tidak ada kredensial
tersimpan yang bisa dipakai transien).

Langkah manual yang tersisa (oleh parent/user, sekali saja):
1. Buka Supabase Dashboard proyek yang sama → SQL Editor.
2. Tempel SELURUH isi `supabase/migrasi-judul-guru.sql` → Run.
3. Verifikasi: 6 tabel baru di atas ada; tabel lama tidak berubah.
4. Setelah itu redeploy preview (env server `SUPABASE_URL` +
   `SUPABASE_SECRET_KEY` sudah ada di project preview) lalu verifikasi
   lewat browser: login guru → buat/salin/edit judul → reload → judul
   tetap ada; login guru lain → daftarnya kosong (terpisah).

## Yang TIDAK sempat terverifikasi di sesi ini

- Penerapan migrasi (butuh kredensial — lihat di atas).
- Alur API end-to-end dengan database hidup (endpoint tanpa sesi
  terbukti 403; perilaku dengan sesi + database perlu redeploy +
  browser oleh parent).
- Alur siswa, demo flag, dan tabel lama: TIDAK disentuh (verifikasi
  lewat `git status`/`git diff` sebelum commit).
