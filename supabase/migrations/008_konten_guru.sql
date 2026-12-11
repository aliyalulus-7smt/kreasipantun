-- Migrasi 008: konten per guru (override) — opsi A (user, 11 Des 2026).
-- Guru boleh meng-override konten tahap Kenali/Eksplorasi/Asah untuk
-- fenomena tertentu; siswa melihat konten versi gurunya sendiri (lewat
-- kelas -> classes.guru_id); yang belum di-override tetap memakai konten
-- bawaan aplikasi (data/fenomena.ts + data/revisi.ts).
--
-- Tabel konten_guru: satu baris = satu tahap satu fenomena milik satu guru.
--   konten (jsonb) bentuknya mengikuti tahap yang di-override:
--   - kenali:     { judul, tipe, data } (TahapKonten; tipe artikel/video/gambar/pilih-makanan)
--   - eksplorasi: { misi: [Misi x 4] } (bentuk data/revisi.ts)
--   - asah:       { tipe, instruksi, data } (AsahRevisi)
-- Isi konten SELALU divalidasi server (server/utils/konten-guru.ts)
-- sebelum disimpan — jangan percaya input client.
--
-- Akses: aplikasi memakai BFF (session cookie), BUKAN Supabase Auth, jadi
-- penegakan kepemilikan yang sesungguhnya ada di server (requireGuru +
-- filter guru_id = user.id di setiap query). Policy RLS di bawah memakai
-- auth.uid() sebagai pertahanan berlapis: tanpa JWT Supabase, client
-- langsung tidak akan pernah lolos; service_role (dipakai server) melewati
-- RLS. Jangan longgarkan policy ini tanpa mengubah server.
--
-- Bucket Storage konten-guru: gambar stimulus yang di-upload guru
-- (maks 2MB, jpg/png/webp — divalidasi server). Video hanya link YouTube.
-- Aman dijalankan ulang (if not exists / on conflict / drop policy if exists).
create table if not exists public.konten_guru (
  id uuid primary key default gen_random_uuid(),
  guru_id uuid not null,
  fenomena_id text not null,
  tahap text not null check (tahap in ('kenali', 'eksplorasi', 'asah')),
  konten jsonb not null,
  updated_at timestamptz not null default now(),
  unique (guru_id, fenomena_id, tahap)
);
create index if not exists idx_konten_guru_guru on public.konten_guru (guru_id);
create index if not exists idx_konten_guru_fenomena on public.konten_guru (fenomena_id, tahap);
comment on table public.konten_guru is 'Override konten tahap per guru (opsi A): satu baris = satu tahap satu fenomena milik satu guru. Konten bawaan dipakai bila baris tidak ada.';
comment on column public.konten_guru.konten is 'Isi tahap pengganti (jsonb): kenali {judul,tipe,data}; eksplorasi {misi:[x4]}; asah {tipe,instruksi,data}. Divalidasi server/utils/konten-guru.ts.';

alter table public.konten_guru enable row level security;
drop policy if exists "konten-guru milik guru" on public.konten_guru;
create policy "konten-guru milik guru" on public.konten_guru
  for all to authenticated using (auth.uid() = guru_id) with check (auth.uid() = guru_id);
-- Tanpa policy untuk role anon: client anonim tidak bisa membaca/menulis
-- tabel ini sama sekali; baca siswa hanya lewat server (service_role).

-- ---- Bucket Storage untuk gambar stimulus guru ----
insert into storage.buckets (id, name, public)
values ('konten-guru', 'konten-guru', true)
on conflict (id) do update set public = true;

drop policy if exists "konten-guru baca publik" on storage.objects;
create policy "konten-guru baca publik" on storage.objects
  for select to anon, authenticated using (bucket_id = 'konten-guru');
drop policy if exists "konten-guru upload guru" on storage.objects;
create policy "konten-guru upload guru" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'konten-guru'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
-- Upload dari aplikasi tetap lewat server (service_role, melewati RLS);
-- policy insert di atas hanya cadangan bila suatu saat client upload langsung.
