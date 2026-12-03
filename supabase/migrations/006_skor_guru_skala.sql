-- Migrasi 006: penilaian guru skala 1-4 per aspek (user, 3 Des 2026).
-- Rubrik guru berubah dari centang (tiap centang 20 poin) menjadi skor
-- 1-4 per aspek; nilai = jumlah skor x 5 (5 aspek x skor 4 = 20 -> 100).
-- Kolom baru skor_guru (jsonb, mis. {"tema":4,"amanat":3,...}).
-- Kolom centang_guru (migrasi 004) TETAP ADA: penilaian guru lama tetap
-- tersimpan dan tetap ditampilkan; penilaian baru memakai skor_guru.
alter table public.works
  add column if not exists skor_guru jsonb;
comment on column public.works.skor_guru is 'Skor penilaian guru per aspek (skala 1-4): {"tema":4,"amanat":3,"diksi":4,"kepaduan":3,"kreativitas":4}. Nilai = jumlah skor x 5.';
