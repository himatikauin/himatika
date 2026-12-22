-- =====================================================================
-- HIMATIKA Website — migrasi 007
-- Foto grup bidang/DPH: kolom `photo_url` di departments (selain logo_url).
-- Murni perubahan SKEMA: tidak mengubah isi data yang sudah ada.
-- Jalankan SETELAH 001–006. Aman dijalankan ulang (idempotent).
-- =====================================================================

alter table public.departments
  add column if not exists photo_url text not null default '';

-- Dibuat ulang (bukan dilewati bila ada) agar definisinya selalu yang terbaru.
alter table public.departments drop constraint if exists departments_photo_url_check;
alter table public.departments
  add constraint departments_photo_url_check check (photo_url = '' or photo_url ~* '^https?://');

comment on column public.departments.photo_url is
  'Foto grup bidang/DPH (URL gambar). Logo ada di logo_url.';

-- RLS dan grant tidak perlu diubah: berlaku per tabel, otomatis mencakup kolom baru.
