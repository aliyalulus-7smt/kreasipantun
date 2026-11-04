-- =====================================================================
-- Migrasi Judul Pembelajaran buatan guru (Tahap 3 — rombak Kreasi Pantun)
-- ⚠️  FILE INI TIDAK DITERAPKAN ke database mana pun. Ini cetak biru
--     skema untuk saat backend judul guru dibangun; pratinjau saat ini
--     memakai localStorage (lihat composables/useJudulGuru.ts).
--     Tabel Supabase yang SUDAH ADA tidak diubah oleh file ini.
-- =====================================================================

-- Judul pembelajaran milik satu guru.
create table if not exists judul_pembelajaran (
  id            uuid primary key default gen_random_uuid(),
  guru_id       text not null,              -- id guru pemilik (hanya pemilik yang bisa edit)
  nama          text not null,
  deskripsi     text not null default '',
  cover         text not null default '📘', -- emoji / URL gambar
  mode          text not null default 'wajib' check (mode in ('wajib', 'bebas')),
  status        text not null default 'draf'  check (status in ('draf', 'terbit', 'arsip')),
  kelas         text[] not null default '{}', -- kelas yang dipasangi
  suplemen      text not null default '',   -- teks suplemen (bila guru mengubah suplemen bawaan)
  dibuat        timestamptz not null default now(),
  diubah        timestamptz not null default now()
);
create index if not exists idx_judul_guru on judul_pembelajaran (guru_id, status);

-- Fenomena di dalam satu judul. `arsip` = soft-delete: fenomena yang
-- sudah dikerjakan siswa tidak boleh dihapus, hanya diarsipkan.
create table if not exists fenomena_guru (
  id            uuid primary key default gen_random_uuid(),
  judul_id      uuid not null references judul_pembelajaran (id) on delete cascade,
  urutan        int  not null default 0,
  nama          text not null,
  deskripsi     text not null default '',
  ilustrasi     text not null default '',
  warna         text not null default 'sky',
  ikon          text not null default '🌿',
  arsip         boolean not null default false
);
create index if not exists idx_fenomena_judul on fenomena_guru (judul_id, urutan);

-- Lencana per fenomena (nama wajib diisi; guru boleh upload lencana
-- sendiri — `gambar_url` opsional, kartu bergaya tetap jadi fallback).
create table if not exists lencana_guru (
  id            uuid primary key default gen_random_uuid(),
  fenomena_id   uuid not null references fenomena_guru (id) on delete cascade,
  nama          text not null,
  pesan         text not null default '',
  gambar_url    text not null default ''
);
create unique index if not exists idx_lencana_fenomena on lencana_guru (fenomena_id);

-- Tahap di dalam satu fenomena. `template` = id katalog (artikel, video,
-- gambar, bebas, pilah, benarSalah, kuis, susun, pasangRima,
-- pasangKelompok, hitungSuku, kelompokSuku, perbaikiSuku, isiRumpang,
-- tulis, refleksiApresiasi, evaluasi; kontainer eksplorasi4/tulis2/
-- pilihMakanan hanya untuk Paket Bawaan). `data` = isi konten guru (JSON).
create table if not exists tahap_guru (
  id            uuid primary key default gen_random_uuid(),
  fenomena_id   uuid not null references fenomena_guru (id) on delete cascade,
  urutan        int  not null default 0,
  nama          text not null,
  template      text not null,
  label_5e      text not null default '',
  syarat        text not null default 'semua' check (syarat in ('semua', 'baca')),
  umpan         text not null default 'langsung' check (umpan in ('langsung', 'tunda')),
  boleh_ulang   boolean not null default true,
  data          jsonb not null default '{}'::jsonb
);
create index if not exists idx_tahap_fenomena on tahap_guru (fenomena_id, urutan);

-- Butir soal/aktivitas turunan (opsional, untuk query & laporan per butir;
-- sumber kebenaran tetap `tahap_guru.data`). Satu baris per soal/item/
-- pasangan/tugas di dalam tahap.
create table if not exists butir_tahap (
  id            uuid primary key default gen_random_uuid(),
  tahap_id      uuid not null references tahap_guru (id) on delete cascade,
  jenis         text not null,              -- soal | item | pasangan | tugas | misi
  urutan        int  not null default 0,
  isi           jsonb not null default '{}'::jsonb
);
create index if not exists idx_butir_tahap on butir_tahap (tahap_id, urutan);

-- Progres siswa per judul (kunci per judul+fenomena+tahap, agar tidak
-- bentrok dengan progres lama fenomena:tahap). `pernah_salah` dipakai
-- gerbang Ekspresikan (Refleksi vs Apresiasi) dan laporan guru.
create table if not exists progres_judul (
  id            uuid primary key default gen_random_uuid(),
  judul_id      uuid not null references judul_pembelajaran (id) on delete cascade,
  siswa_id      text not null,
  fenomena_id   uuid not null references fenomena_guru (id) on delete cascade,
  tahap_id      uuid not null references tahap_guru (id) on delete cascade,
  selesai       boolean not null default false,
  pernah_salah  boolean not null default false,
  jawaban       jsonb not null default '{}'::jsonb,
  diubah        timestamptz not null default now(),
  unique (judul_id, siswa_id, fenomena_id, tahap_id)
);
create index if not exists idx_progres_judul_siswa on progres_judul (judul_id, siswa_id);

-- RLS (disarankan saat diterapkan): aktifkan RLS dan batasi baris ke
-- guru pemilik untuk tabel judul/fenomena/tahap/butir/lencana, serta ke
-- siswa yang terdaftar di kelas judul untuk progres_judul. Kebijakan
-- persisnya mengikuti pola RLS tabel siswa/karya yang sudah ada.
