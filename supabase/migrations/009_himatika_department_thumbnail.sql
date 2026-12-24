-- Thumbnail terpisah untuk kartu bidang; foto grup portrait tetap photo_url.
alter table public.departments
  add column if not exists thumbnail_url text not null default '';
alter table public.departments drop constraint if exists departments_thumbnail_url_check;
alter table public.departments add constraint departments_thumbnail_url_check
  check (thumbnail_url = '' or thumbnail_url ~* '^https?://');
comment on column public.departments.thumbnail_url is 'Foto grup landscape untuk kartu profil bidang';
-- Foto Tentang Kami / kabinet pada pengaturan situs.
alter table public.site_settings
  add column if not exists profile_image_url text not null default '';
