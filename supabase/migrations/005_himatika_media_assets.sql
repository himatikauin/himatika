-- =====================================================================
-- HIMATIKA Website — migrasi 005
-- Pencatatan file yang diunggah admin ke ImageKit.
-- Kolom gambar di tabel lain tetap menyimpan URL penuh; tabel ini hanya memetakan
-- URL -> fileId ImageKit supaya file lama bisa DIHAPUS saat gambar diganti/dihapus
-- (penghapusan di ImageKit butuh fileId dan dilakukan oleh Edge Function `imagekit`).
-- File lama/eksternal yang tidak ada di tabel ini tidak pernah dihapus.
-- Jalankan SETELAH 001–004. Aman dijalankan ulang (idempotent).
-- =====================================================================

create table if not exists public.media_assets (
  id         uuid primary key default gen_random_uuid(),
  file_id    text not null unique,                       -- fileId dari ImageKit
  url        text not null unique check (url ~* '^https://'),
  file_path  text not null default '',
  folder     text not null default '',                   -- events | explores | site | ukb | members
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.media_assets enable row level security;

-- Hanya staf yang boleh melihat/mencatat/menghapus. Publik tidak punya akses.
drop policy if exists "Staff read media assets" on public.media_assets;
create policy "Staff read media assets" on public.media_assets
  for select to authenticated using (public.is_himatika_admin());

drop policy if exists "Staff insert media assets" on public.media_assets;
create policy "Staff insert media assets" on public.media_assets
  for insert to authenticated with check (public.is_himatika_admin());

drop policy if exists "Staff delete media assets" on public.media_assets;
create policy "Staff delete media assets" on public.media_assets
  for delete to authenticated using (public.is_himatika_admin());

grant select, insert, delete on public.media_assets to authenticated;

-- Supabase Storage tidak dipakai aplikasi. Jika Anda pernah menjalankan versi awal migrasi 001
-- (yang membuat bucket `himatika-media`), bucket itu boleh dibiarkan atau dihapus lewat
-- Dashboard > Storage bila sudah yakin kosong.
