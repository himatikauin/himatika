-- =====================================================================
-- HIMATIKA Website — migrasi 002
-- Menambahkan: peran (admin/editor), konten profil (sejarah, jurusan, bagan),
-- bidang & pengurus, UKB, dan pendaftaran kegiatan.
-- Jalankan SETELAH 001_himatika_schema.sql. Aman dijalankan ulang (idempotent).
-- =====================================================================

-- =====================================================================
-- 1. PERAN: admin (penuh) dan editor (konten saja)
--    - admin : semua konten + pengaturan situs
--    - editor: events, explores, UKB, bidang, pengurus, upload gambar
--    Baris yang sudah ada diberi role 'editor' agar tidak ada eskalasi hak akses.
--    Promosikan hanya akun yang telah diverifikasi dengan role='admin'.
-- =====================================================================
alter table public.admin_users
  add column if not exists role text not null default 'editor'
  check (role in ('admin', 'editor'));

-- Tetapkan default editor juga bila kolom role sudah ada.
-- Ini hanya memengaruhi INSERT berikutnya yang tidak menyertakan role;
-- nilai role baris yang sudah ada tidak diubah.
alter table public.admin_users alter column role set default 'editor';

-- Enforce the role set for new writes even if an existing role column did not
-- have this constraint. NOT VALID avoids rewriting/scanning existing rows;
-- existing unsupported/null roles remain non-authorized until reviewed.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.admin_users'::regclass
      and conname = 'admin_users_role_check'
  ) then
    alter table public.admin_users
      add constraint admin_users_role_check
      check (role in ('admin', 'editor')) not valid;
  end if;
end
$$;

-- Role selain admin/editor tidak dianggap sebagai staf oleh RLS.
create or replace function public.is_himatika_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid() and role in ('admin', 'editor')
  )
$$;

grant execute on function public.is_himatika_admin() to anon, authenticated;

create or replace function public.himatika_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.admin_users where user_id = auth.uid() and role in ('admin', 'editor')
$$;

create or replace function public.is_himatika_full_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid() and role = 'admin')
$$;

grant execute on function public.himatika_role() to anon, authenticated;
grant execute on function public.is_himatika_full_admin() to anon, authenticated;

-- Pengaturan situs hanya boleh diubah admin penuh.
drop policy if exists "Admin manage site settings" on public.site_settings;
drop policy if exists "Full admin manage site settings" on public.site_settings;
create policy "Full admin manage site settings" on public.site_settings
  for all to authenticated
  using (public.is_himatika_full_admin()) with check (public.is_himatika_full_admin());

-- =====================================================================
-- 2. SITE SETTINGS: konten profil & identitas situs
-- =====================================================================
alter table public.site_settings
  add column if not exists history_text       text not null default '',
  add column if not exists department_profile text not null default '',  -- profil jurusan Pendidikan Matematika
  add column if not exists logo_url           text not null default '',
  add column if not exists favicon_url        text not null default '',
  add column if not exists org_chart_url      text not null default '',  -- gambar bagan struktur organisasi
  add column if not exists highlight_text     text not null default '',  -- banner info singkat di beranda
  add column if not exists highlight_url      text not null default '';

-- =====================================================================
-- 3. EVENTS: pendaftaran
--    Tampil sebagai "mendatang" bila event_date >= hari ini; selain itu masuk dokumentasi.
-- =====================================================================
alter table public.events
  add column if not exists registration_url  text not null default '',
  add column if not exists registration_open boolean not null default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'events_registration_url_check') then
    alter table public.events
      add constraint events_registration_url_check
      check (registration_url = '' or registration_url ~* '^https?://');
  end if;
end
$$;

-- =====================================================================
-- 4. BIDANG & PENGURUS
-- =====================================================================
create table if not exists public.departments (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(btrim(name)) > 0),
  description text not null default '',   -- tugas & fungsi bidang
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.org_members (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(btrim(name)) > 0),
  position      text not null default '',                 -- jabatan, mis. "Ketua Umum"
  department_id uuid references public.departments (id) on delete set null,
  period        text not null default '',                 -- mis. "2026-2027"
  photo_url     text not null default '',
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists org_members_department_idx on public.org_members (department_id);
create index if not exists org_members_period_sort_idx on public.org_members (period, sort_order);

-- =====================================================================
-- 5. UKB (Unit Kegiatan Bidang)
-- =====================================================================
create table if not exists public.ukb (
  id           uuid primary key default gen_random_uuid(),
  code         text not null unique check (code ~ '^[A-Z0-9]{2,10}$'),
  name         text not null default '',
  former_name  text not null default '',
  description  text not null default '',
  cover_url    text not null default '',
  gallery_urls text[] not null default '{}',
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- =====================================================================
-- 6. Trigger updated_at
-- =====================================================================
drop trigger if exists departments_touch on public.departments;
create trigger departments_touch before update on public.departments
  for each row execute function public.himatika_touch_updated_at();

drop trigger if exists org_members_touch on public.org_members;
create trigger org_members_touch before update on public.org_members
  for each row execute function public.himatika_touch_updated_at();

drop trigger if exists ukb_touch on public.ukb;
create trigger ukb_touch before update on public.ukb
  for each row execute function public.himatika_touch_updated_at();

-- =====================================================================
-- 7. RLS: publik membaca, staf (admin & editor) mengelola
-- =====================================================================
alter table public.departments enable row level security;
alter table public.org_members enable row level security;
alter table public.ukb         enable row level security;

drop policy if exists "Public read departments" on public.departments;
create policy "Public read departments" on public.departments
  for select to anon, authenticated using (true);
drop policy if exists "Staff manage departments" on public.departments;
create policy "Staff manage departments" on public.departments
  for all to authenticated
  using (public.is_himatika_admin()) with check (public.is_himatika_admin());

drop policy if exists "Public read org members" on public.org_members;
create policy "Public read org members" on public.org_members
  for select to anon, authenticated using (true);
drop policy if exists "Staff manage org members" on public.org_members;
create policy "Staff manage org members" on public.org_members
  for all to authenticated
  using (public.is_himatika_admin()) with check (public.is_himatika_admin());

drop policy if exists "Public read ukb" on public.ukb;
create policy "Public read ukb" on public.ukb
  for select to anon, authenticated using (true);
drop policy if exists "Staff manage ukb" on public.ukb;
create policy "Staff manage ukb" on public.ukb
  for all to authenticated
  using (public.is_himatika_admin()) with check (public.is_himatika_admin());

grant select on public.departments, public.org_members, public.ukb to anon, authenticated;
grant insert, update, delete on public.departments, public.org_members, public.ukb to authenticated;

-- =====================================================================
-- 8. SEED: empat UKB (isi deskripsi & dokumentasi diisi admin lewat panel)
--    Nama lengkap UKB PS belum diketahui; ubah di panel admin.
-- =====================================================================
insert into public.ukb (code, name, former_name, sort_order) values
  ('PO',  'Pengembangan Organisasi',     '',       1),
  ('PPM', 'Pengembangan Pers Mahasiswa', '',       2),
  ('PI',  'Pengembangan Intelektual',    'PKEAK',  3),
  ('PS',  'PS',                          '',       4)
on conflict (code) do nothing;
