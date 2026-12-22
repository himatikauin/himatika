-- =====================================================================
-- HIMATIKA Website — migrasi 006
-- Statistik beranda (PRD P-04): kolom `stats` di site_settings.
-- Murni perubahan SKEMA: tidak mengubah isi data yang sudah ada.
-- (Koreksi ejaan "Sekedar" -> "Sekadar" ada di skrip terpisah dan opsional:
--  supabase/optional/fix_spelling_sekadar.sql)
-- Jalankan SETELAH 001–005. Aman dijalankan ulang (idempotent).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Fungsi validasi bentuk `stats`
--    Bentuk yang sah: array berisi paling banyak 6 objek, masing-masing
--      { "value": "50+", "label": "Anggota aktif" }
--    value 1–12 karakter, label 1–40 karakter (setelah spasi pinggir dipangkas).
--    Batas ini sama dengan yang dicek di sisi JavaScript (src/lib/api/stats.js),
--    tetapi database tetap menjadi pengaman akhir bila ada klien lain.
-- ---------------------------------------------------------------------
create or replace function public.himatika_valid_stats(s jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when s is null or jsonb_typeof(s) <> 'array' then false
    when jsonb_array_length(s) > 6 then false
    else not exists (
      select 1
      from jsonb_array_elements(s) as e
      where jsonb_typeof(e) <> 'object'
         or jsonb_typeof(e -> 'value') is distinct from 'string'
         or jsonb_typeof(e -> 'label') is distinct from 'string'
         or char_length(btrim(e ->> 'value')) not between 1 and 12
         or char_length(btrim(e ->> 'label')) not between 1 and 40
    )
  end
$$;

-- ---------------------------------------------------------------------
-- 2. site_settings.stats
--    "Tahun perjalanan" TIDAK disimpan di sini: dihitung di frontend dari
--    site_settings.founded_date (2 Des 1999), jadi tidak perlu diperbarui tiap tahun.
--    Sengaja TIDAK di-seed: angka anggota dan program unggulan menunggu konfirmasi
--    pengurus (PRD bagian 15, nomor 2 dan 6). Selama kosong, beranda hanya
--    menampilkan tahun perjalanan.
-- ---------------------------------------------------------------------
alter table public.site_settings
  add column if not exists stats jsonb not null default '[]'::jsonb;

-- Constraint dibuat ulang (bukan dilewati bila ada) agar definisinya selalu yang terbaru.
-- Nama constraint hanya dipakai pada tabel ini, jadi tidak bisa bentrok dengan tabel lain.
alter table public.site_settings drop constraint if exists site_settings_stats_check;
alter table public.site_settings
  add constraint site_settings_stats_check check (public.himatika_valid_stats(stats));

comment on column public.site_settings.stats is
  'Statistik beranda yang diisi admin: array objek {value, label}, maksimal 6. Tahun perjalanan dihitung dari founded_date.';

-- RLS tidak perlu diubah: kebijakan yang sudah ada pada site_settings
-- (baca publik, ubah hanya admin penuh) otomatis berlaku untuk kolom baru.
