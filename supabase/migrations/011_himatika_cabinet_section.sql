-- Section kabinet di halaman Profil. Aman dijalankan lebih dari sekali.
alter table public.site_settings
  add column if not exists cabinet_philosophy jsonb not null default '[]'::jsonb,
  add column if not exists cabinet_history jsonb not null default '[]'::jsonb;
