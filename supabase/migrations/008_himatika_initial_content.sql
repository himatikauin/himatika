-- =====================================================================
-- HIMATIKA Website — migrasi 008
-- DATA AWAL: (a) gambar bawaan yang sudah diunggah ke ImageKit dan
--            (b) nilai SEMENTARA (placeholder) sampai pengurus menetapkan yang sebenarnya
--            (PRD bagian 15, "Data sementara").
--
-- Aturan:
--   * Semua nilai tetap dikelola admin lewat panel; ganti kapan saja.
--   * Hanya MENGISI YANG MASIH KOSONG. Tidak pernah menimpa isian admin.
--   * Jalankan SEKALI setelah 001–007. Menjalankan ulang tidak mengubah data yang sudah
--     terisi, tetapi bila admin sengaja mengosongkan seluruh statistik/gambar atau menghapus
--     seluruh bidang, menjalankan ulang akan mengisinya kembali.
--   * Sengaja TIDAK mengarang orang, program kerja, sejarah, atau profil jurusan.
--     Bagian itu dibiarkan kosong dan tampil sebagai keadaan kosong (PRD P-10).
--   * Endpoint ImageKit di bawah adalah akun resmi HIMATIKA (bukan rahasia). Bila akun berganti,
--     ubah nilai `endpoint` dan jalankan pada basis data baru.
--   * Struktur folder yang diharapkan ada di ImageKit: docs/IMAGEKIT_ASSETS.md.
-- Aman dijalankan ulang (idempotent).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Statistik beranda: angka sementara dari desain beranda (PRD bagian 15, nomor 2).
--    Tahun perjalanan tidak ada di sini; dihitung otomatis dari founded_date.
--    Ganti lewat Admin -> Pengaturan situs -> Statistik beranda.
-- ---------------------------------------------------------------------
update public.site_settings
   set stats = '[{"value":"50+","label":"Anggota aktif"},{"value":"5","label":"Program unggulan"}]'::jsonb
 where id = 1
   and stats = '[]'::jsonb;

do $initial$
declare
  endpoint text := 'https://ik.imagekit.io/sp33ajhm6';
begin
  endpoint := regexp_replace(endpoint, '/+$', '');

  -- -------------------------------------------------------------------
  -- 2. Gambar pengaturan situs (hanya yang masih kosong)
  -- -------------------------------------------------------------------
  update public.site_settings set
    logo_url         = case when logo_url         = '' then endpoint || '/assets/brand/logo_himatika_plain.webp' else logo_url         end,
    cabinet_logo_url = case when cabinet_logo_url = '' then endpoint || '/assets/brand/logo_kabinet_plain.webp'  else cabinet_logo_url end,
    hero_image_url   = case when hero_image_url   = '' then endpoint || '/assets/other/mainHero.webp'            else hero_image_url   end
  where id = 1;

  -- -------------------------------------------------------------------
  -- 3. Gambar acara bawaan: sampul = foto 1, galeri = semua foto di foldernya.
  --    Hanya acara yang cover dan galerinya masih kosong. Logo acara tidak ada di
  --    struktur ImageKit saat ini, jadi dibiarkan kosong.
  -- -------------------------------------------------------------------
  update public.events e
     set cover_url    = endpoint || '/assets/event/' || v.folder || '/1.webp',
         gallery_urls = (select array_agg(endpoint || '/assets/event/' || v.folder || '/' || n::text || '.webp' order by n)
                           from generate_series(1, v.cnt) as n)
    from (values ('ABSOLUTE', 'absolute', 5),
                 ('HIMATIKA Mengabdi', 'himaabdi', 5),
                 ('TEOREMA', 'teorema', 10),
                 ('STUKOM', 'stukom', 10),
                 ('GAMMA FEST', 'gamma', 12)) as v(title, folder, cnt)
   where e.title = v.title and e.cover_url = '' and e.gallery_urls = '{}';

  -- -------------------------------------------------------------------
  -- 4. Thumbnail eksplorasi yang berasal dari ImageKit (hanya yang masih kosong)
  -- -------------------------------------------------------------------
  update public.explores
     set thumbnail_url = endpoint || '/assets/other/matlib.webp'
   where title ilike 'MatLib%' and thumbnail_url = '';

  update public.explores
     set thumbnail_url = endpoint || '/assets/other/kabinetEsca_jpg.png'
   where title ilike '%AFTER MOVIE%ESCALOGIA%' and thumbnail_url = '';

  -- -------------------------------------------------------------------
  -- 5. Sembilan bidang: penampung bernama "[Sementara] Bidang <KODE>" dengan logo dan foto grup
  --    yang sudah ada di ImageKit (PRD bagian 15, nomor 17). Nama lengkap bidang menunggu pengurus;
  --    admin cukup MENGUBAH nama dan profilnya lewat Admin -> Profil (slug = kode, tetap stabil).
  --    Hanya diisi bila belum ada bidang sama sekali; DPH tidak disentuh kecuali foto grupnya.
  -- -------------------------------------------------------------------
  insert into public.departments (name, slug, kind, logo_url, photo_url, sort_order)
  select '[Sementara] Bidang ' || upper(c.code), c.code, 'bidang',
         endpoint || '/assets/bidang/logo/logo_' || c.code || '.png',
         endpoint || '/assets/bidang/pic/grup_' || c.code || '.png',
         c.ord
    from (values ('kp', 1), ('pao', 2), ('pi', 3), ('pkeak', 4), ('pkw', 5),
                 ('pm', 6), ('po', 7), ('ppm', 8), ('ps', 9)) as c(code, ord)
   where not exists (select 1 from public.departments where kind = 'bidang');

  update public.departments
     set photo_url = endpoint || '/assets/bidang/pic/grup_dph.png'
   where kind = 'dph' and photo_url = '';
end
$initial$;
