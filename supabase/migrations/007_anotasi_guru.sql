-- Migrasi 007: anotasi guru per kata pada karya (user, 10 Des 2026).
-- Guru bisa mencoret/menyorot kata tertentu di pantun siswa + komentar
-- singkat per tanda, supaya siswa tahu persis kata mana yang salah.
-- Kolom baru anotasi_guru (jsonb):
--   [{ baris:1-4, kata, awal, akhir, jenis:'coret'|'sorot', komentar }]
-- awal/akhir = offset karakter dalam larik itu (0-based, akhir eksklusif).
-- Anotasi hanya metadata lapisan tampilan — teks larik1-4 tidak diubah.
-- Disimpan bersama skor rubrik + komentar umum lewat endpoint nilai.
-- Aman dijalankan ulang (add column if not exists).
alter table public.works
  add column if not exists anotasi_guru jsonb;
comment on column public.works.anotasi_guru is 'Koreksi guru per kata: [{baris:1-4, kata, awal, akhir, jenis:''coret''|''sorot'', komentar}]. Offset karakter dalam larik (0-based, akhir eksklusif).';
