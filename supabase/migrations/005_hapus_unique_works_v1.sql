-- ============================================================
-- Migrasi 005 (2 Des 2026): hapus UNIQUE v1 di tabel works.
--
-- AKAR MASALAH bug "pantun tidak tersimpan" (laporan user 2 Des
-- 22:22, akun ayaya): constraint UNIQUE (user_id, phenomenon, task)
-- peninggalan model v1. Di model v2, insert karya TIDAK mengisi
-- kolom phenomenon/task (default 1,1) — jadi tiap siswa hanya bisa
-- punya SATU karya; karya ke-2 (dan seterusnya) selalu gagal dengan
-- error 23505 "duplicate key", dan halaman Asah menampilkan galat
-- "Karya gagal tersimpan". Ini juga sebabnya akun tes siswatestrev
-- hanya punya 1 karya Fenomena 1 padahal Asah mengirim 2 tugas.
--
-- Model v2: tiap karya adalah satu pantun mandiri; duplikat dicegah
-- oleh aplikasi (cek larik di AsahDuaTugas), bukan oleh constraint
-- ini. Menghapusnya aman (precedent: migrasi 003 menghapus UNIQUE
-- v1 di tabel evaluations dengan alasan yang sama). TIDAK ada baris
-- yang dihapus atau diubah.
-- ============================================================

alter table public.works drop constraint if exists works_user_id_phenomenon_task_key;
