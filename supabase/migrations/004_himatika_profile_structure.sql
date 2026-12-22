-- =====================================================================
-- HIMATIKA Website — migrasi 004
-- Struktur halaman Profil:
--   01 Mengenal HIMATIKA : profil singkat, sejarah (berdiri 2 Des 1999), visi-misi
--   02 Meet the People   : DPH + sembilan bidang (logo, profil, anggota, program kerja)
-- Jalankan SETELAH 001–003. Aman dijalankan ulang (idempotent).
-- Isi organisasi (nama sembilan bidang, anggota) TIDAK di-seed:
-- diisi pengurus lewat panel admin.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. site_settings: tanggal berdiri
--    (kolom lain yang pernah ditambahkan versi awal migrasi ini dan tidak dipakai lagi dibuang)
-- ---------------------------------------------------------------------
alter table public.site_settings
  add column if not exists founded_date date;

-- core_values sengaja dipertahankan. Kolom/data historis tidak dihapus oleh migration ini.

update public.site_settings set founded_date = date '1999-12-02' where id = 1 and founded_date is null;

-- ---------------------------------------------------------------------
-- 2. departments: DPH + bidang
--    kind 'dph'    : Dewan Pimpinan HIMATIKA (Ketum, Sekum, Bendum) — hanya satu
--    kind 'bidang' : sembilan bidang, masing-masing punya logo
-- ---------------------------------------------------------------------
alter table public.departments
  add column if not exists slug             text not null default '',
  add column if not exists kind             text not null default 'bidang' check (kind in ('dph', 'bidang')),
  add column if not exists logo_url         text not null default '',
  add column if not exists responsibilities text[] not null default '{}';   -- tanggung jawab (poin)

create or replace function public.himatika_fill_department_slug()
returns trigger
language plpgsql
as $$
declare
  base text;
begin
  if new.slug is null or btrim(new.slug) = '' then
    base := trim(both '-' from lower(regexp_replace(coalesce(new.name, ''), '[^a-zA-Z0-9]+', '-', 'g')));
    if base = '' then base := 'bidang'; end if;
    new.slug := base;
  end if;
  if exists (select 1 from public.departments where slug = new.slug and id <> new.id) then
    new.slug := new.slug || '-' || substr(new.id::text, 1, 6);
  end if;
  return new;
end
$$;

drop trigger if exists departments_slug_fill on public.departments;
create trigger departments_slug_fill
  before insert or update of slug, name on public.departments
  for each row execute function public.himatika_fill_department_slug();

update public.departments set slug = '' where slug = '';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'departments_slug_format_check') then
    alter table public.departments
      add constraint departments_slug_format_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
  end if;
end
$$;

create unique index if not exists departments_slug_key on public.departments (slug);
create unique index if not exists departments_single_dph on public.departments (kind) where kind = 'dph';

-- DPH adalah fakta struktural (Ketum, Sekum, Bendum); anggotanya diisi lewat admin.
insert into public.departments (name, slug, kind, sort_order)
select 'Dewan Pimpinan HIMATIKA (DPH)', 'dph', 'dph', 0
where not exists (select 1 from public.departments where kind = 'dph');

-- ---------------------------------------------------------------------
-- 3. programs: program kerja per bidang, dengan dokumentasi & ketercapaian
-- ---------------------------------------------------------------------
create table if not exists public.programs (
  id            uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments (id) on delete cascade,
  title         text not null check (length(btrim(title)) > 0),
  description   text not null default '',
  period        text not null default '',                 -- mis. "2026-2027"
  status        text not null default 'planned' check (status in ('planned', 'ongoing', 'done')),
  achievement   text not null default '',                 -- ketercapaian / hasil
  event_id      uuid references public.events (id) on delete set null,   -- tautan ke acara bila ada
  gallery_urls  text[] not null default '{}',             -- dokumentasi
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists programs_department_sort_idx on public.programs (department_id, sort_order);

drop trigger if exists programs_touch on public.programs;
create trigger programs_touch before update on public.programs
  for each row execute function public.himatika_touch_updated_at();

alter table public.programs enable row level security;

drop policy if exists "Public read programs" on public.programs;
create policy "Public read programs" on public.programs
  for select to anon, authenticated using (true);
drop policy if exists "Staff manage programs" on public.programs;
create policy "Staff manage programs" on public.programs
  for all to authenticated
  using (public.is_himatika_admin()) with check (public.is_himatika_admin());

grant select on public.programs to anon, authenticated;
grant insert, update, delete on public.programs to authenticated;
