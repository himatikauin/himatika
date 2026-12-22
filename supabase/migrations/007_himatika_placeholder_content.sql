-- =====================================================================
-- HIMATIKA Website — migrasi 007
-- DATA SEMENTARA (placeholder) agar situs bisa ditinjau sebelum pengurus
-- menetapkan angka dan nama yang sebenarnya (PRD bagian 15, "Data sementara").
--
-- Aturan:
--   * Semua nilai di sini tetap dikelola admin lewat panel; ganti kapan saja.
--   * Hanya MENGISI YANG MASIH KOSONG. Tidak pernah menimpa isian admin.
--   * Jalankan SEKALI setelah 001–006. Menjalankan ulang tidak mengubah data yang sudah
--     terisi, tetapi bila admin sengaja mengosongkan seluruh statistik atau menghapus
--     seluruh bidang, menjalankan ulang akan mengisinya kembali.
--   * Sengaja TIDAK mengarang orang, program kerja, sejarah, atau profil jurusan.
--     Bagian itu dibiarkan kosong dan tampil sebagai keadaan kosong (PRD P-10).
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

-- ---------------------------------------------------------------------
-- 2. Sembilan bidang: penampung bernama "[Sementara] Bidang 1" … "9" (PRD bagian 15, nomor 17).
--    Admin cukup MENGUBAH nama, logo, dan profilnya lewat Admin -> Profil (slug ikut
--    mengikuti bila dikosongkan lalu disimpan ulang). Hanya diisi bila belum ada bidang sama sekali;
--    DPH tidak disentuh.
-- ---------------------------------------------------------------------
insert into public.departments (name, kind, sort_order)
select '[Sementara] Bidang ' || n, 'bidang', n
  from generate_series(1, 9) as n
 where not exists (select 1 from public.departments where kind = 'bidang');
