-- ============================================================
-- Migrasi 004 (2 Des 2026): penilaian pantun 5 aspek — teman & guru.
-- Rubrik (data/penilaian.ts): Kesesuaian Tema, Kejelasan Amanat,
-- Ketepatan Diksi, Kepaduan Isi, Kreativitas dan Keaslian.
-- Centang per aspek (bukan skor 1-4): tiap centang = 20 poin,
-- 5 centang = 100 (nilai guru dihitung otomatis dari centang).
-- Aman dijalankan ulang (if not exists / add column if not exists).
--
-- JANGAN jalankan semua statement sebagai satu string query (driver
-- pg membatalkan semuanya bila satu statement gagal) — jalankan per
-- statement, atau paste ke Supabase Dashboard > SQL Editor.
-- ============================================================

-- ---- PENILAIAN TEMAN: satu penilaian per pasangan (karya, penilai) ----
create table if not exists public.work_penilaian_teman (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  centang jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(work_id, user_id)
);
create index if not exists work_penilaian_teman_work_idx on public.work_penilaian_teman(work_id);
alter table public.work_penilaian_teman enable row level security;
-- Tidak ada policy: akses hanya lewat BFF (service_role), seperti works.

-- ---- WORKS -> centang guru (array id aspek, mis. ["tema","diksi"]) ----
-- Nilai guru (nilai_guru, 0-100) tetap dihitung dari centang:
-- jumlah centang x 20. Kolom nilai_guru/komentar_guru/dinilai_at
-- sudah ada sejak migrasi 003.
alter table public.works add column if not exists centang_guru jsonb;
