-- Foto Tentang Kami / kabinet pada pengaturan situs.
alter table public.site_settings
  add column if not exists profile_image_url text not null default '';
