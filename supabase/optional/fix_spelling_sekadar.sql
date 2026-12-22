-- =====================================================================
-- OPSIONAL — koreksi ejaan baku "Sekedar" -> "Sekadar" pada teks situs.
-- Hanya untuk basis data yang sempat menjalankan seed 001 VERSI LAMA. Seed 001 yang terbaru
-- sudah menulis "Sekadar", jadi instalasi baru tidak memerlukan skrip ini.
-- PRD bagian 12 (Bahasa) dan bagian 15 nomor 4 meminta ejaan "sekadar".
-- Skrip ini MENGUBAH ISI DATA (bukan skema), karena itu dipisah dari migrasi 006
-- dan dijalankan manual setelah ditinjau.
--
-- Cara pakai:
--   1. (Opsional) Pratinjau dulu di SQL Editor:
--        select id, hero_headline, contact_intro from public.site_settings
--        where (hero_headline || hero_subheadline || hero_description || about_text
--               || history_text || department_profile || cabinet_description || contact_intro) ~* 'sekedar';
--      Baris yang muncul adalah baris yang akan berubah. Kosong = tidak ada yang perlu dikoreksi.
--   2. Jalankan seluruh skrip ini.
--   3. Aman dijalankan ulang; hanya baris yang masih mengandung kata itu yang disentuh,
--      jadi teks yang sudah Anda ubah lewat panel admin tidak tertimpa.
-- =====================================================================
update public.site_settings set
  hero_headline       = replace(replace(hero_headline,       'Sekedar', 'Sekadar'), 'sekedar', 'sekadar'),
  hero_subheadline    = replace(replace(hero_subheadline,    'Sekedar', 'Sekadar'), 'sekedar', 'sekadar'),
  hero_description    = replace(replace(hero_description,    'Sekedar', 'Sekadar'), 'sekedar', 'sekadar'),
  about_text          = replace(replace(about_text,          'Sekedar', 'Sekadar'), 'sekedar', 'sekadar'),
  history_text        = replace(replace(history_text,        'Sekedar', 'Sekadar'), 'sekedar', 'sekadar'),
  department_profile  = replace(replace(department_profile,  'Sekedar', 'Sekadar'), 'sekedar', 'sekadar'),
  cabinet_description = replace(replace(cabinet_description, 'Sekedar', 'Sekadar'), 'sekedar', 'sekadar'),
  contact_intro       = replace(replace(contact_intro,       'Sekedar', 'Sekadar'), 'sekedar', 'sekadar')
where id = 1
  and (hero_headline || hero_subheadline || hero_description || about_text || history_text
       || department_profile || cabinet_description || contact_intro) ~* 'sekedar';
