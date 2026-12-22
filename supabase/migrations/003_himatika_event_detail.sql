-- =====================================================================
-- HIMATIKA Website — migrasi 003
-- Halaman detail acara (/acara/:slug): slug, tujuan, waktu, peserta, sorotan,
-- kontak, serta pendaftaran VOLUNTEER/PANITIA (opsional) di samping peserta.
-- Jalankan SETELAH 001 dan 002. Aman dijalankan ulang (idempotent).
--
-- Pemetaan dengan model acara yang diminta:
--   title/theme/category  -> title / theme (subjudul) / category
--   status "upcoming"     -> DITURUNKAN dari event_date (bukan disimpan)
--   cover/description     -> cover_url / description
--   date/time/location    -> event_date + date_label / event_time / location
--   documentation         -> gallery_urls (+ aftermovie_url)
--   registrationUrl       -> registration_url (+ registration_open)
-- =====================================================================

alter table public.events
  add column if not exists slug           text not null default '',
  add column if not exists objectives     text[] not null default '{}',
  add column if not exists event_time     text not null default '',   -- teks bebas, mis. "08.00 – 16.00 WIB"
  add column if not exists participants   text not null default '',   -- sasaran / jumlah peserta
  add column if not exists highlights     text[] not null default '{}',
  add column if not exists contact        text not null default '',   -- narahubung
  add column if not exists volunteer_url  text not null default '',
  add column if not exists volunteer_open boolean not null default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'events_volunteer_url_check') then
    alter table public.events
      add constraint events_volunteer_url_check
      check (volunteer_url = '' or volunteer_url ~* '^https?://');
  end if;
end
$$;

-- ---------------------------------------------------------------------
-- Slug otomatis: dari judul bila kosong; bila bentrok ditambah 6 karakter id.
-- ---------------------------------------------------------------------
create or replace function public.himatika_fill_event_slug()
returns trigger
language plpgsql
as $$
declare
  base text;
begin
  if new.slug is null or btrim(new.slug) = '' then
    base := trim(both '-' from lower(regexp_replace(coalesce(new.title, ''), '[^a-zA-Z0-9]+', '-', 'g')));
    if base = '' then base := 'acara'; end if;
    new.slug := base;
  end if;
  if exists (select 1 from public.events where slug = new.slug and id <> new.id) then
    new.slug := new.slug || '-' || substr(new.id::text, 1, 6);
  end if;
  return new;
end
$$;

drop trigger if exists events_slug_fill on public.events;
create trigger events_slug_fill
  before insert or update of slug, title on public.events
  for each row execute function public.himatika_fill_event_slug();

-- Isi slug untuk baris yang sudah ada (trigger dijalankan lewat update).
update public.events set slug = '' where slug = '';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'events_slug_format_check') then
    alter table public.events
      add constraint events_slug_format_check
      check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
  end if;
end
$$;

create unique index if not exists events_slug_key on public.events (slug);
