-- =====================================================================
-- OPSIONAL — memulihkan gambar bawaan acara dari cadangan Anda.
-- Seed tidak menyertakan gambar. Jika Anda ingin gambar lama tampil lagi:
--   1. Unggah cadangan ke akun ImageKit BARU dengan struktur folder yang sama
--      (mis. /assets/img/event/absolute/1.webp, /assets/brand/logoAbsolute.webp,
--       /assets/mainHero.webp).
--   2. Ganti nilai `endpoint` di bawah dengan URL endpoint ImageKit baru Anda.
--   3. Jalankan di SQL Editor. Hanya mengisi kolom gambar yang masih kosong,
--      jadi tidak menimpa gambar yang sudah Anda unggah lewat panel admin.
-- Cara lain tanpa SQL: unggah gambar langsung lewat panel admin.
-- =====================================================================
do $restore$
declare
  endpoint text := 'https://ik.imagekit.io/GANTI_DENGAN_ID_ANDA';
begin
  endpoint := regexp_replace(endpoint, '/+$', '');
  if endpoint like '%GANTI_DENGAN_ID_ANDA%' or endpoint !~ '^https://' then
    raise exception 'Isi endpoint ImageKit baru terlebih dahulu (https://ik.imagekit.io/<id>).';
  end if;

  update public.events
     set cover_url    = endpoint || '/assets/img/event/absolute/1.webp',
         logo_url     = endpoint || '/assets/brand/logoAbsolute.webp',
         gallery_urls = (select coalesce(array_agg(endpoint || p order by ord), '{}') from unnest(array['/assets/img/event/absolute/1.webp', '/assets/img/event/absolute/2.webp', '/assets/img/event/absolute/3.webp', '/assets/img/event/absolute/4.webp', '/assets/img/event/absolute/5.webp']) with ordinality as t(p, ord))
   where title = 'ABSOLUTE' and cover_url = '' and gallery_urls = '{}';

  update public.events
     set cover_url    = endpoint || '/assets/img/event/himaabdi/1.webp',
         logo_url     = endpoint || '/assets/brand/logoHimabdi.webp',
         gallery_urls = (select coalesce(array_agg(endpoint || p order by ord), '{}') from unnest(array['/assets/img/event/himaabdi/1.webp', '/assets/img/event/himaabdi/2.webp', '/assets/img/event/himaabdi/3.webp', '/assets/img/event/himaabdi/4.webp', '/assets/img/event/himaabdi/5.webp']) with ordinality as t(p, ord))
   where title = 'HIMATIKA Mengabdi' and cover_url = '' and gallery_urls = '{}';

  update public.events
     set cover_url    = endpoint || '/assets/img/event/teorema/1.webp',
         logo_url     = endpoint || '/assets/brand/logoTeo.webp',
         gallery_urls = (select coalesce(array_agg(endpoint || p order by ord), '{}') from unnest(array['/assets/img/event/teorema/1.webp', '/assets/img/event/teorema/2.webp', '/assets/img/event/teorema/3.webp', '/assets/img/event/teorema/4.webp', '/assets/img/event/teorema/5.webp', '/assets/img/event/teorema/6.webp', '/assets/img/event/teorema/7.webp', '/assets/img/event/teorema/8.webp', '/assets/img/event/teorema/9.webp', '/assets/img/event/teorema/10.webp']) with ordinality as t(p, ord))
   where title = 'TEOREMA' and cover_url = '' and gallery_urls = '{}';

  update public.events
     set cover_url    = endpoint || '/assets/img/event/stukom/1.webp',
         logo_url     = '',
         gallery_urls = (select coalesce(array_agg(endpoint || p order by ord), '{}') from unnest(array['/assets/img/event/stukom/1.webp', '/assets/img/event/stukom/2.webp', '/assets/img/event/stukom/3.webp', '/assets/img/event/stukom/4.webp', '/assets/img/event/stukom/5.webp', '/assets/img/event/stukom/6.webp', '/assets/img/event/stukom/7.webp', '/assets/img/event/stukom/8.webp', '/assets/img/event/stukom/9.webp', '/assets/img/event/stukom/10.webp']) with ordinality as t(p, ord))
   where title = 'STUKOM' and cover_url = '' and gallery_urls = '{}';

  update public.events
     set cover_url    = endpoint || '/assets/img/event/gamma/1.webp',
         logo_url     = endpoint || '/assets/brand/logoGamma.webp',
         gallery_urls = (select coalesce(array_agg(endpoint || p order by ord), '{}') from unnest(array['/assets/img/event/gamma/1.webp', '/assets/img/event/gamma/2.webp', '/assets/img/event/gamma/3.webp', '/assets/img/event/gamma/4.webp', '/assets/img/event/gamma/5.webp', '/assets/img/event/gamma/6.webp', '/assets/img/event/gamma/7.webp', '/assets/img/event/gamma/8.webp', '/assets/img/event/gamma/9.webp', '/assets/img/event/gamma/10.webp', '/assets/img/event/gamma/11.webp', '/assets/img/event/gamma/12.webp']) with ordinality as t(p, ord))
   where title = 'GAMMA FEST' and cover_url = '' and gallery_urls = '{}';

  update public.site_settings
     set hero_image_url = endpoint || '/assets/mainHero.webp'
   where id = 1 and hero_image_url = '';
end
$restore$;
