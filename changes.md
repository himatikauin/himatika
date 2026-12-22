# Laporan Perubahan Implementasi HIMATIKA

**Tanggal:** 17 Desember 2026  
**Cakupan:** Integrasi lokal React/Vite, Supabase, ImageKit, dan Admin Dashboard.  
**Status:** Implementasi lokal selesai; koneksi dan perubahan layanan remote belum dilakukan.

## Perubahan yang dibuat

- Menambahkan `@supabase/supabase-js` dan `react-router-dom` ke `package.json` serta lockfile.
- Membuat `src/admin/AdminApp.jsx` dengan login Supabase Auth, pemeriksaan role admin/editor, dashboard statistik, CRUD acara, eksplorasi, UKB, bidang, pengurus, dan program kerja, pengaturan khusus admin, serta pustaka media.
- Pustaka media menyediakan daftar berdasarkan kategori, preview, upload gambar PNG/JPG/WebP maksimal 5 MB, dan penghapusan dengan konfirmasi. Upload memakai Edge Function untuk signing dan menyimpan metadata ke `media_assets`.
- Menambahkan API untuk membaca dan menghapus catatan media di `src/lib/api/shared.js`.
- Mengaktifkan routing admin di `src/App.jsx` dan `src/main.jsx`.
- Menghubungkan data acara dan eksplorasi publik ke `fetchSiteContent()` dengan fallback lokal.
- Membuat `.env.example` berisi URL Supabase target dan slot anon key. Tidak ada private key.

## Pemeriksaan

- `npm run build`: lulus, 511 modul; ada peringatan ukuran bundle JavaScript di atas 500 kB.
- Tes Edge Function: 16 dari 16 lulus.
- ESLint pada file implementasi utama: lulus.
- `npm run lint`: gagal dengan 11 error yang sudah ada pada komponen/data, termasuk aturan Hooks di `EventSection.jsx`.
- `git diff --check`: lulus.
- npm melaporkan 17 vulnerability advisories dan peringatan install script `esbuild` belum diizinkan. Tidak menjalankan `npm audit fix` dan tidak mengizinkan script tersebut. Build berhasil.

## Belum dilakukan

- Tidak menjalankan SQL atau migration, mengubah database, mengatur secrets, atau mengubah konfigurasi Supabase.
- Tidak mengunggah aset, termasuk 18 aset backup, ke ImageKit.
- Tidak menghapus file ImageKit, deploy, commit, atau push.
- Tidak menguji login, CRUD, atau media terhadap Supabase/ImageKit remote.

## Persetujuan dan keputusan yang diperlukan

1. **Migration database 001–005:** persetujuan pemilik diperlukan sebelum dijalankan pada project `mzbzjsgxldduyhpnxxii`.
2. **Migration 004 dan `core_values`:** migration memuat `DROP COLUMN IF EXISTS core_values`. Sebelum dijalankan, periksa apakah kolom ada dan apakah berisi data; tentukan ekspor/preservasi data. Jangan menjalankan migration 004 sampai dampaknya disetujui.
3. **Supabase Edge Function:** persetujuan diperlukan sebelum deployment `imagekit` dan pengaturan secrets `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_PUBLIC_KEY`, serta konfigurasi origin yang diperlukan. Private key hanya boleh disimpan sebagai secret server-side.
4. **Konfigurasi frontend lokal:** pemilik/operator perlu mengisi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di `.env` lokal. Jangan menaruh service-role key atau ImageKit private key di frontend.
5. **Deployment website:** pastikan hosting mendukung rewrite SPA agar `/admin/login` dan rute admin lain dapat dibuka langsung; persetujuan deployment tetap diperlukan.
6. **Integrasi publik lanjutan:** profil, UKB, dan pengaturan situs belum terhubung ke halaman publik. Komponen publik masih memiliki referensi endpoint ImageKit lama; penyesuaian endpoint dan konten perlu dilakukan setelah cakupan aset serta rencana migrasi disetujui.
7. **Audit dependency:** tinjau 17 advisories dan tentukan pembaruan versi yang kompatibel sebelum perubahan dependency keamanan. Tidak ada upgrade otomatis dilakukan.

## Langkah berikutnya

1. Verifikasi schema remote dan status migration melalui akses read-only.
2. Periksa `site_settings.core_values` dan sepakati cara preservasi sebelum migration 004.
3. Setelah persetujuan tertulis, jalankan migration melalui metode yang disetujui dan verifikasi schema/RLS.
4. Atur secrets dan origin Edge Function, deploy fungsi, lalu uji autentikasi dan signing dengan akun staf uji.
5. Uji upload satu file uji yang disetujui—bukan aset backup—serta verifikasi metadata, preview, penggantian, dan penghapusan.
6. Hubungkan profil, UKB, dan pengaturan publik; tinjau endpoint aset lama dan tujuan baru sebelum mengubahnya.
7. Pastikan rewrite hosting, jalankan ulang build/lint/tes, lalu minta persetujuan terpisah sebelum deployment.

## Catatan

Perubahan lokal tersedia untuk ditinjau. Tidak ada persetujuan umum untuk laporan ini yang dianggap sebagai persetujuan menjalankan SQL, mengubah secrets, mengunggah aset, atau melakukan deployment.

## Revisi migration lokal untuk ditinjau

Perubahan berikut adalah diff substansial dari revisi tahap ini. File migration dalam workspace saat ini belum tracked Git, sehingga `git diff` biasa tidak mempunyai baseline HEAD untuk kelima file tersebut; blok diff ini mencatat perubahan yang dibuat pada tahap ini secara eksplisit.

```diff
--- a/supabase/migrations/002_himatika_profile_ukb.sql
+++ b/supabase/migrations/002_himatika_profile_ukb.sql
@@
---    Baris admin_users yang sudah ada otomatis menjadi 'admin'.
+--    Baris yang sudah ada diberi role 'editor' agar tidak ada eskalasi hak akses.
+--    Promosikan hanya akun yang telah diverifikasi dengan role='admin'.
@@
-  add column if not exists role text not null default 'admin'
+  add column if not exists role text not null default 'editor'

--- a/supabase/migrations/004_himatika_profile_structure.sql
+++ b/supabase/migrations/004_himatika_profile_structure.sql
@@
-alter table public.site_settings drop column if exists core_values;
+-- core_values sengaja dipertahankan. Kolom/data historis tidak dihapus oleh migration ini.

--- a/supabase/migrations/001_himatika_schema.sql
+++ b/supabase/migrations/001_himatika_schema.sql
@@
--- 10. SETELAH MEMBUAT USER ADMIN (Authentication > Users), daftarkan UUID-nya:
---     insert into public.admin_users (user_id) values ('PASTE_AUTH_USER_UUID_HERE');
+-- 10. Setelah migration 002, daftarkan staf dengan role eksplisit:
+--     insert into public.admin_users (user_id, role) values ('AUTH_USER_UUID', 'admin');
+--     Gunakan 'editor' untuk pengelola konten tanpa akses pengaturan situs.

--- a/supabase/README.md
+++ b/supabase/README.md
@@
-> Jika project ini berbagi `admin_users` dengan `waroeng`, semua admin waroeng otomatis berperan `admin` di sini.
+> Bila `admin_users` berbagi dengan layanan lain, migration 002 memberi baris existing role `editor` untuk mencegah eskalasi. Verifikasi pemilik akun dan promosikan secara eksplisit hanya akun HIMATIKA yang memang berwenang sebagai `admin`.
```

## Isi migration lokal terbaru

Salinan di bawah berasal langsung dari file lokal pada saat laporan ini dibuat. Isi ini untuk review; tidak ada SQL yang dieksekusi.

### `supabase/migrations/001_himatika_schema.sql`

````sql
-- =====================================================================
-- HIMATIKA Website â€” skema awal (CMS untuk events, explores, site_settings)
-- Jalankan di Supabase Dashboard > SQL Editor. Aman dijalankan ulang (idempotent).
-- Pola mengikuti repo `waroeng` (allowlist admin + RLS). Gambar disimpan di ImageKit.
-- =====================================================================

create extension if not exists pgcrypto;

-- =====================================================================
-- 1. ADMIN ALLOWLIST
--    Tabel yang sama dengan waroeng (create if not exists), sehingga aman
--    jika kedua proyek berbagi satu project Supabase.
-- =====================================================================
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_himatika_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid())
$$;

grant execute on function public.is_himatika_admin() to anon, authenticated;

-- =====================================================================
-- 2. UTILITAS: trigger updated_at
-- =====================================================================
create or replace function public.himatika_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end
$$;

-- =====================================================================
-- 3. SITE SETTINGS (satu baris, id = 1)
--    Menggantikan kabinet.js + socials.js + teks hero/kontak yang hardcode.
-- =====================================================================
create table if not exists public.site_settings (
  id                  integer primary key default 1 check (id = 1),

  org_name            text not null default 'HIMATIKA UIN SGD Bandung',

  -- Profil kabinet
  cabinet_name        text not null default '',
  cabinet_period      text not null default '',
  cabinet_motto       text not null default '',
  cabinet_description text not null default '',
  cabinet_logo_url    text not null default '',

  -- Hero
  hero_headline       text not null default '',
  hero_subheadline    text not null default '',
  hero_description    text not null default '',
  hero_cta_label      text not null default '',
  hero_image_url      text not null default '',

  -- Profil, visi & misi
  about_text          text not null default '',
  vision              text not null default '',
  missions            text[] not null default '{}',

  -- Kontak
  contact_intro       text not null default '',
  contact_address     text not null default '',
  contact_whatsapp    text not null default '',
  contact_email       text not null default '',
  maps_embed_url      text not null default '' check (maps_embed_url = '' or maps_embed_url ~* '^https://'),

  -- Media sosial: [{ "platform": "instagram", "label": "Instagram", "url": "https://..." }]
  socials             jsonb not null default '[]'::jsonb check (jsonb_typeof(socials) = 'array'),

  updated_at          timestamptz not null default now()
);

drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch
  before update on public.site_settings
  for each row execute function public.himatika_touch_updated_at();

-- =====================================================================
-- 4. EVENTS  (menggantikan event.js)
--    status: 'active' tampil di situs publik, 'archived' disembunyikan.
--    sort_order ascending (angka kecil tampil lebih dulu).
-- =====================================================================
create table if not exists public.events (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (length(btrim(title)) > 0),
  theme          text not null default '',
  category       text not null default '',
  event_date     date,
  date_label     text not null default '',   -- teks tampilan bebas, mis. "Aprâ€“Mei 2025"
  location       text not null default '',
  description    text not null default '',
  cover_url      text not null default '',   -- poster / gambar utama
  logo_url       text not null default '',
  gallery_urls   text[] not null default '{}',
  aftermovie_url text not null default '' check (aftermovie_url = '' or aftermovie_url ~* '^https?://'),
  status         text not null default 'active' check (status in ('active', 'archived')),
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists events_status_sort_idx on public.events (status, sort_order);

drop trigger if exists events_touch on public.events;
create trigger events_touch
  before update on public.events
  for each row execute function public.himatika_touch_updated_at();

-- =====================================================================
-- 5. EXPLORES  (menggantikan explore.js: artikel, podcast, video, karya)
--    status: 'published' tampil di situs publik, 'draft' hanya untuk admin.
--    sort_order ascending (angka kecil tampil lebih dulu).
-- =====================================================================
create table if not exists public.explores (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (length(btrim(title)) > 0),
  tag           text not null default '',    -- Artikel, Podcast, Video, MatLib, dst.
  thumbnail_url text not null default '',
  link          text not null check (link ~* '^https?://'),
  time_label    text not null default '',    -- teks tampilan bebas, mis. "11 Mei 2025" atau "Apr-Mei"
  published_at  date,
  status        text not null default 'published' check (status in ('draft', 'published')),
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists explores_status_sort_idx on public.explores (status, sort_order);

drop trigger if exists explores_touch on public.explores;
create trigger explores_touch
  before update on public.explores
  for each row execute function public.himatika_touch_updated_at();

-- =====================================================================
-- 6. ROW LEVEL SECURITY
-- =====================================================================
alter table public.admin_users   enable row level security;
alter table public.site_settings enable row level security;
alter table public.events        enable row level security;
alter table public.explores      enable row level security;

drop policy if exists "Admin allowlist is private" on public.admin_users;
create policy "Admin allowlist is private" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings" on public.site_settings
  for select to anon, authenticated using (true);
drop policy if exists "Admin manage site settings" on public.site_settings;
create policy "Admin manage site settings" on public.site_settings
  for all to authenticated
  using (public.is_himatika_admin()) with check (public.is_himatika_admin());

drop policy if exists "Public read active events" on public.events;
create policy "Public read active events" on public.events
  for select to anon, authenticated
  using (status = 'active' or public.is_himatika_admin());
drop policy if exists "Admin manage events" on public.events;
create policy "Admin manage events" on public.events
  for all to authenticated
  using (public.is_himatika_admin()) with check (public.is_himatika_admin());

drop policy if exists "Public read published explores" on public.explores;
create policy "Public read published explores" on public.explores
  for select to anon, authenticated
  using (status = 'published' or public.is_himatika_admin());
drop policy if exists "Admin manage explores" on public.explores;
create policy "Admin manage explores" on public.explores
  for all to authenticated
  using (public.is_himatika_admin()) with check (public.is_himatika_admin());

-- =====================================================================
-- 7. (Gambar disimpan di ImageKit, bukan Supabase Storage â€” lihat migrasi 005.)
-- =====================================================================

-- =====================================================================
-- 8. (cadangan) Hak akses tabel â€” Supabase biasanya sudah memberi default,
--    pembatasan sebenarnya dilakukan oleh RLS di atas.
-- =====================================================================
grant select on public.site_settings, public.events, public.explores to anon, authenticated;
grant insert, update, delete on public.site_settings, public.events, public.explores to authenticated;
grant select on public.admin_users to authenticated;

-- =====================================================================
-- 9. SEED DATA (dikonversi dari src/data/event.js, explore.js, kabinet.js, socials.js)
--    Idempotent: hanya mengisi tabel yang masih kosong, jadi aman dijalankan ulang.
-- =====================================================================
do $seed$
begin
  if not exists (select 1 from public.events) then
    insert into public.events
      (title, theme, category, event_date, date_label, location, description,
       cover_url, logo_url, gallery_urls, aftermovie_url, status, sort_order)
    values
    ('ABSOLUTE', 'Abillity Skill and Learning Math Competition', 'Kompetisi', null, 'Aprâ€“Mei 2025', '',
     'ABSOLUTE Abillity Skill and Learning Math Competition, merupakan Event yang diselenggarakan oleh HIMATIKA UIN SGD Bandung dan merupakan Kegiatan besar pertama yang dilaksanakan. Acara ini bertujuan untuk meningkatkan minat dan kemampuan Mahasiswa dalam bidang matematika, mapun bakat.',
     '', '', '{}'::text[], '', 'active', 1),
    ('HIMATIKA Mengabdi', 'Pengabdian kepada Masyarakat bersama HIMATIKA', 'Pengabdian', null, 'Junâ€“Jul 2025', '',
     'Sebagai wujud pemenuhan Tri Dharma Perguruan Tinggi, khususnya pada aspek pengabdian kepada masyarakat. Melalui kegiatan ini, mahasiswa didorong untuk menumbuhkan dan mengembangkan kesadaran sosial sehingga lebih peka terhadap kondisi masyarakat. Selain itu, kegiatan ini juga menjadi wadah bagi Mahasiswa Pendidikan Matematika untuk mengasah kreativitas, serta berkontribusi nyata dalam memberikan manfaat bagi lingkungan sekitar. ',
     '', '', '{}'::text[], '', 'active', 2),
    ('TEOREMA', 'Ta''aruf Edukasi Orientasi Jurusan Pendidikan Matematika', 'Orientasi', null, 'Sepâ€“Okt 2025', '',
     'TEOREMA merupakan bentuk pembinaan mahasiswa baru untuk menumbuhkan kesadaran spiritual, intelektual, dan sosial melalui pengalaman belajar yang menyeluruh. Program kerja ini diorientasikan pada penanaman nilai beradab, berwawasan, kreatif, serta bersinergi agar mahasiswa mampu berkembang secara utuh. Dengan begitu, TEOREMA menjadi sarana menanamkan nilai keislaman, pendidikan, dan keorganisasian sebagai fondasi awal berproses di HIMATIKA.',
     '', '', '{}'::text[], '', 'active', 3),
    ('STUKOM', 'Studi Komparatif: HIMATIKA UIN X HIMATIKA ITB X GUMATIKA IPB', 'Studi Banding', null, '', '',
     'Studi Komparatif merupakan kegiatan kunjungan dan forum diskusi yang diselenggarakan HIMATIKA UIN Sunan Gunung Djati sebagai sarana pertukaran gagasan, pengalaman, serta wawasan keorganisasian dengan himpunan mahasiswa lain. Kegiatan ini difokuskan pada pemaparan program kerja, sistem kepengurusan, dan manajemen organisasi guna membandingkan serta mengambil praktik-praktik terbaik yang dapat diadaptasi, sehingga tercipta hubungan kelembagaan yang harmonis dan peluang kerja sama yang berkelanjutan.',
     '', '', '{}'::text[], '', 'active', 4),
    ('GAMMA FEST', 'Generation of Mathematics Education Festival', 'Festival', null, 'Oktâ€“Des 2025', '',
     'GAMMA FEST adalah event terakhir yang diselenggarakan oleh HIMATIKA sekaligus sebagai perayaan milad HIMATIKA UIN SGD Bandung.',
     '', '', '{}'::text[], '', 'active', 5);
  end if;

  if not exists (select 1 from public.explores) then
    insert into public.explores
      (title, tag, thumbnail_url, link, time_label, published_at, status, sort_order)
    values
    ('ðŸŽ™ [HP #S02/E01] Kenalan Lebih Dekat Dengan Kabinet ESCALOGIA', 'Podcast', 'https://i.ytimg.com/vi/RLXIbPMXWnM/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLBZ3HNFluAUG2sfRcKm28G7xkVm7Q', 'https://youtu.be/RLXIbPMXWnM?si=PvoV6vsnc4tPj077', '11 Mei 2025', null, 'published', 13),
    ('Implementasi Program Makan Bergizi Gratis: Antara Harapan dan Tantangan', 'Artikel', 'https://mmc.tirto.id/image/otf/1240x0/2025/01/13/img-20250113-wa0012_ratio-16x9.jpg', 'https://himatikauinsgd.medium.com/implementasi-program-makan-bergizi-gratis-antara-harapan-dan-tantangan-673c92aa4e54', '24 Mei 2025', null, 'published', 12),
    ('MatLib: Matematika Library', 'MatLib', '', 'https://sites.google.com/view/mathlib-himatika/', 'Jan-Des', null, 'published', 11),
    ('[AFTER MOVIE â€“ ABSOLUTE HIMATIKA 2025]', 'Video', 'https://i.ytimg.com/vi/vjPsl5nw7Fg/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLC1EvnkmIzMXiyO3W9RQ5LsPeqxYg', 'https://youtu.be/vjPsl5nw7Fg?si=i1Zd81z1YzopVTwj', 'Apr-Mei', null, 'published', 10),
    ('Indonesia Diterjang Badai PHK: Berenang atau Tenggelam?', 'Artikel', 'https://beritabaru.co/wp-content/uploads/2024/09/demo_buruh_tolak_phk_massal.jpg', 'https://himatikauinsgd.medium.com/indonesia-diterjang-badai-phk-berenang-atau-tenggelam-659b3dcb8fec', '24 Mei 2025', null, 'published', 9),
    ('[AFTER MOVIE â€“ HIMATIKA Mengabdi 2025]', 'Video', 'https://i.ytimg.com/vi/ETuY2fCgCz8/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDcXRdFkIZ5l9b5rFr_7WkJOBkUmA', 'https://youtu.be/ETuY2fCgCz8?si=YKxoY7HxpaKq_srJ', 'Jun-Jul', null, 'published', 8),
    ('ðŸŽ™ [HP #S02/E02] Ngobrol Tentang Self Awareness', 'Podcast', 'https://i.ytimg.com/vi/YHCfs8XJe6A/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLAMp7M_AYLfORRsB_0JR8c3q_uFbw', 'https://youtu.be/YHCfs8XJe6A?si=csqO3e8UMqX8zbds', '12 Nov 2025', null, 'published', 7),
    ('Kenakalan Remaja dan Jalan Militer: Solusi atau Sementara?', 'Artikel', 'https://asset.kompas.com/crops/S1bhYug8CXtHHt4xOrvOMnLI2Hg=/0x0:4160x2773/1200x800/data/photo/2025/05/05/68181d1e0ef1f.jpg', 'https://himatikauinsgd.medium.com/kenakalan-remaja-dan-jalan-militer-solusi-atau-sementara-5a130aa80cac', '25 Mei 2025', null, 'published', 6),
    ('[AFTER MOVIE â€“ TEOREMA 2025]', 'Video', 'https://i.ytimg.com/vi/PQ5KT2fKVDo/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLBKdismmFT_CfeN1Ijnb7hmb2bNdA', 'https://youtu.be/PQ5KT2fKVDo?si=7GwvVCVLwSu56kTW', 'Sep-Okt', null, 'published', 5),
    ('ðŸŽ™ [HP #S02/E03] Berbincang Tentang Self Improvement', 'Podcast', 'https://i.ytimg.com/vi/9bAfe1PPu44/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLC53CyY8NkVcQQSLERYzaWyW4ZNVA', 'https://youtu.be/9bAfe1PPu44?si=OrIUIvmFKY9svOOP', '15 Des 2025', null, 'published', 4),
    ('ðŸŽ™ [HP #S02/E04] Sharing Session Horror Story', 'Podcast', 'https://i.ytimg.com/vi/GtV6it19F6M/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDyzV5clzthmM468CMbIDVbErqlhw', 'https://youtu.be/GtV6it19F6M?si=GWpskbMM4w15XvEF', '15 Des 2025', null, 'published', 3),
    ('[AFTER MOVIE - GAMMA FEST 2025]', 'Video', 'https://i.ytimg.com/vi/jOZpLWQZdfY/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLBOwYs8ZnpZ2ET1NVPm62aV8Vnlww', 'https://youtu.be/jOZpLWQZdfY?si=T-YdDEXbrKAGZn1W', 'Okt-Des', null, 'published', 2),
    ('[AFTER MOVIE - Kabinet ESCALOGIA 2025]', 'Video', '', 'https://www.instagram.com/reel/DTFRdwIkdWZ/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==', '4 Jan 2026', null, 'published', 1);
  end if;
end
$seed$;

insert into public.site_settings
  (id, org_name, cabinet_name, cabinet_period, cabinet_motto, cabinet_description, cabinet_logo_url,
   hero_headline, hero_subheadline, hero_description, hero_cta_label, hero_image_url,
   about_text, vision, missions,
   contact_intro, contact_address, contact_whatsapp, contact_email, maps_embed_url, socials)
values
  (1, 'HIMATIKA UIN SGD Bandung', 'Ascensia', '2026-2027', '', '', '',
   'Lebih dari Sekedar Angka', 'Kami adalah Keluarga',
   'HIMATIKA UIN Sunan Gunung Djati Bandung adalah wadah bagi mahasiswa Pendidikan Matematika untuk belajar, berkarya, dan mengabdi sejak 1999.',
   'Lihat Kegiatan Kami', '',
   'Sejak berdiri pada 2 Desember 1999, HIMATIKA UIN Sunan Gunung Djati Bandung menjadi ruang tumbuh bagi mahasiswa Pendidikan Matematika tempat untuk mengasah akademik, menumbuhkan kreativitas, dan berkontribusi bagi masyarakat melalui semangat Tridarma Perguruan Tinggi.',
   'â€œMewujudkan HIMATIKA yang Unggul, Optimal, serta Transformatif melalui kinerja yang Efisien dan Bersinergi.â€',
   array['Optimalisasi minat serta bakat mahasiswa guna meningkatkan prestasi secara bertingkat.', 'Mendorong kolaborasi serta sinergi guna mencapai tujuan bersama.', 'Mendorong semangat transformatif dan inovatif guna menciptakan lingkungan organisasi yang adaptif dan progressif']::text[],
   'Punya pertanyaan, saran, atau ingin bekerja sama? Kami siap membantu Anda. Kirimkan pesan melalui formulir dan sosial media kami, atau kunjungi lokasi kami untuk mendapatkan informasi lebih lanjut.',
   'Sekretariat: Gd. Student Center Lt. 3 kampus 1 UIN Sunan Gunung Djati Bandung Jl. A. H. Nasution No. 105 Cibiru-Bandung 40614',
   '+62-851-5995-0656', '',
   'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d24795.078878790464!2d107.70737059999999!3d-6.9369369!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68c302db3434f5%3A0xdf4aacdb8618199c!2sUIN%20Sunan%20Gunung%20Djati%20Bandung!5e1!3m2!1sid!2sid!4v1766065796321!5m2!1sid!2sid',
   '[{"platform":"instagram","label":"Instagram","url":"https://www.instagram.com/himatikauinsgd"},{"platform":"youtube","label":"YouTube","url":"https://www.youtube.com/@himatikauinbandungofficial797"},{"platform":"tiktok","label":"TikTok","url":"https://www.tiktok.com/@himatika_uinsgd"}]'::jsonb)
on conflict (id) do nothing;

-- =====================================================================
-- 10. Setelah migration 002, daftarkan staf dengan role eksplisit:
--     insert into public.admin_users (user_id, role) values ('AUTH_USER_UUID', 'admin');
--     Gunakan 'editor' untuk pengelola konten tanpa akses pengaturan situs.
-- =====================================================================
```

### `supabase/migrations/002_himatika_profile_ukb.sql`

```sql
-- =====================================================================
-- HIMATIKA Website â€” migrasi 002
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

-- is_himatika_admin() dari 001 tetap berarti "staf" (admin ATAU editor).
create or replace function public.himatika_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.admin_users where user_id = auth.uid()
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

``n
### `supabase/migrations/003_himatika_event_detail.sql`

````sql
-- =====================================================================
-- HIMATIKA Website â€” migrasi 003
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
  add column if not exists event_time     text not null default '',   -- teks bebas, mis. "08.00 â€“ 16.00 WIB"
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
```

### `supabase/migrations/004_himatika_profile_structure.sql`

````sql
-- =====================================================================
-- HIMATIKA Website â€” migrasi 004
-- Struktur halaman Profil:
--   01 Mengenal HIMATIKA : profil singkat, sejarah (berdiri 2 Des 1999), visi-misi
--   02 Meet the People   : DPH + sembilan bidang (logo, profil, anggota, program kerja)
-- Jalankan SETELAH 001â€“003. Aman dijalankan ulang (idempotent).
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
--    kind 'dph'    : Dewan Pimpinan HIMATIKA (Ketum, Sekum, Bendum) â€” hanya satu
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
```

### `supabase/migrations/005_himatika_media_assets.sql`

````sql
-- =====================================================================
-- HIMATIKA Website â€” migrasi 005
-- Pencatatan file yang diunggah admin ke ImageKit.
-- Kolom gambar di tabel lain tetap menyimpan URL penuh; tabel ini hanya memetakan
-- URL -> fileId ImageKit supaya file lama bisa DIHAPUS saat gambar diganti/dihapus
-- (penghapusan di ImageKit butuh fileId dan dilakukan oleh Edge Function `imagekit`).
-- File lama/eksternal yang tidak ada di tabel ini tidak pernah dihapus.
-- Jalankan SETELAH 001â€“004. Aman dijalankan ulang (idempotent).
-- =====================================================================

create table if not exists public.media_assets (
  id         uuid primary key default gen_random_uuid(),
  file_id    text not null unique,                       -- fileId dari ImageKit
  url        text not null unique check (url ~* '^https://'),
  file_path  text not null default '',
  folder     text not null default '',                   -- events | explores | site | ukb | members
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.media_assets enable row level security;

-- Hanya staf yang boleh melihat/mencatat/menghapus. Publik tidak punya akses.
drop policy if exists "Staff read media assets" on public.media_assets;
create policy "Staff read media assets" on public.media_assets
  for select to authenticated using (public.is_himatika_admin());

drop policy if exists "Staff insert media assets" on public.media_assets;
create policy "Staff insert media assets" on public.media_assets
  for insert to authenticated with check (public.is_himatika_admin());

drop policy if exists "Staff delete media assets" on public.media_assets;
create policy "Staff delete media assets" on public.media_assets
  for delete to authenticated using (public.is_himatika_admin());

grant select, insert, delete on public.media_assets to authenticated;

-- Supabase Storage tidak dipakai aplikasi. Jika Anda pernah menjalankan versi awal migrasi 001
-- (yang membuat bucket `himatika-media`), bucket itu boleh dibiarkan atau dihapus lewat
-- Dashboard > Storage bila sudah yakin kosong.
```





