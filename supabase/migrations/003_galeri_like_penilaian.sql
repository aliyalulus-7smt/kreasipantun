-- ============================================================
-- Migrasi 003 (REVISI 20 Nov 2026): galeri teman sekelas (like &
-- komentar), penilaian guru di tabel works, dan tabel evaluations (v2).
-- Aman dijalankan ulang (if not exists / add column if not exists).
--
-- TEMUAN 20 Nov 2026: tabel works & evaluations di DB live masih
-- bentuk v1 (works: phenomenon int, task int, lines jsonb, status;
-- evaluations: phenomenon int, answers jsonb, reflection) —
-- schema-v2.sql belum pernah diterapkan penuh. Akibatnya endpoint
-- v2 (POST/GET /api/v1/works, POST /api/v1/guru/evaluasi) gagal
-- total sebelum migrasi ini. Migrasi ini MENAMBAH kolom v2 TANPA
-- menghapus kolom atau baris v1: baris lama tetap ada, hanya tak
-- tampil di galeri v2 (larik1-4 null -> terfilter sebagai tidak
-- valid). Kolom v1 yang NOT NULL diberi default yang lolos CHECK
-- (phenomenon 1..8, task 1..2), supaya insert v2 tidak ditolak.
-- Diterapkan 20 Nov 2026 via skrip per-statement (24/24 OK) +
-- perbaikan default (phenomenon/task/lines) — terverifikasi lewat
-- API live (POST karya, like, komentar semua 200).
-- JANGAN jalankan semua statement sebagai satu string query (driver
-- pg membatalkan semuanya bila satu statement gagal) — jalankan per
-- statement, atau paste ke Supabase Dashboard > SQL Editor.
-- ============================================================

-- ---- LIKE KARYA: satu like per pasangan (karya, pengguna) ----
create table if not exists public.work_likes (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(work_id, user_id)
);
create index if not exists work_likes_work_idx on public.work_likes(work_id);
alter table public.work_likes enable row level security;
-- Tidak ada policy: akses hanya lewat BFF (service_role), seperti works.

-- ---- KOMENTAR KARYA ----
create table if not exists public.work_comments (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  isi text not null,
  created_at timestamptz not null default now()
);
create index if not exists work_comments_work_idx on public.work_comments(work_id);
alter table public.work_comments enable row level security;
-- Tidak ada policy: akses hanya lewat BFF (service_role), seperti works.

-- ---- WORKS -> bentuk v2 (schema-v2.sql) + kolom penilaian guru ----
alter table public.works add column if not exists phenomenon_id text;
alter table public.works add column if not exists judul text;
alter table public.works add column if not exists larik1 text;
alter table public.works add column if not exists larik2 text;
alter table public.works add column if not exists larik3 text;
alter table public.works add column if not exists larik4 text;
alter table public.works add column if not exists is_final boolean default false;
alter table public.works add column if not exists nilai_guru integer;
alter table public.works add column if not exists komentar_guru text;
alter table public.works add column if not exists dinilai_at timestamptz;
-- Default kolom v1 (NOT NULL tanpa default) agar insert v2 lolos CHECK:
alter table public.works alter column phenomenon set default 1;
alter table public.works alter column task set default 1;
alter table public.works alter column lines set default '[]'::jsonb;
create index if not exists works_user_idx on public.works(user_id);

-- ---- EVALUATIONS -> bentuk v2 (schema-v2.sql) ----
-- Penilaian guru per fenomena, terpisah dari karya (dipakai endpoint
-- POST /api/v1/guru/evaluasi).
alter table public.evaluations add column if not exists work_id uuid references public.works(id) on delete cascade;
alter table public.evaluations add column if not exists guru_id uuid references public.users(id) on delete cascade;
alter table public.evaluations add column if not exists phenomenon_id text;
alter table public.evaluations add column if not exists nilai text;
alter table public.evaluations add column if not exists komentar text;
-- Default kolom v1 (NOT NULL tanpa default) agar insert v2 lolos CHECK:
alter table public.evaluations alter column phenomenon set default 1;
alter table public.evaluations alter column answers set default '{}'::jsonb;
create index if not exists evaluations_user_idx on public.evaluations(user_id);
create index if not exists evaluations_guru_idx on public.evaluations(guru_id);
alter table public.evaluations enable row level security;
-- Tidak ada policy: akses hanya lewat BFF (service_role).

-- ---- PERBAIKAN FK evaluations (20 Nov 2026, sesudah migrasi awal) ----
-- FK user_id v1 menunjuk profiles(id), bukan users(id) — insert v2 selalu
-- gagal (500). Dua baris v1 punya user_id yang tak ada di users, jadi FK
-- baru dibuat NOT VALID (baris lama tetap ada, insert baru wajib valid).
alter table public.evaluations drop constraint if exists evaluations_user_id_fkey;
alter table public.evaluations add constraint evaluations_user_id_fkey foreign key (user_id) references public.users(id) on delete cascade not valid;
-- UNIQUE v1 (user_id, phenomenon) memblokir penilaian ke-2 untuk siswa
-- yang sama (phenomenon selalu default 1) — hapus, v2 tak memakainya.
alter table public.evaluations drop constraint if exists evaluations_user_id_phenomenon_key;
