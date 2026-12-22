-- =====================================================================
-- HIMATIKA Website — skema awal (CMS untuk events, explores, site_settings)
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
  date_label     text not null default '',   -- teks tampilan bebas, mis. "Apr–Mei 2025"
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
-- 7. (Gambar disimpan di ImageKit, bukan Supabase Storage — lihat migrasi 005.)
-- =====================================================================

-- =====================================================================
-- 8. (cadangan) Hak akses tabel — Supabase biasanya sudah memberi default,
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
    ('ABSOLUTE', 'Abillity Skill and Learning Math Competition', 'Kompetisi', null, 'Apr–Mei 2025', '',
     'ABSOLUTE Abillity Skill and Learning Math Competition, merupakan Event yang diselenggarakan oleh HIMATIKA UIN SGD Bandung dan merupakan Kegiatan besar pertama yang dilaksanakan. Acara ini bertujuan untuk meningkatkan minat dan kemampuan Mahasiswa dalam bidang matematika, mapun bakat.',
     '', '', '{}'::text[], '', 'active', 1),
    ('HIMATIKA Mengabdi', 'Pengabdian kepada Masyarakat bersama HIMATIKA', 'Pengabdian', null, 'Jun–Jul 2025', '',
     'Sebagai wujud pemenuhan Tri Dharma Perguruan Tinggi, khususnya pada aspek pengabdian kepada masyarakat. Melalui kegiatan ini, mahasiswa didorong untuk menumbuhkan dan mengembangkan kesadaran sosial sehingga lebih peka terhadap kondisi masyarakat. Selain itu, kegiatan ini juga menjadi wadah bagi Mahasiswa Pendidikan Matematika untuk mengasah kreativitas, serta berkontribusi nyata dalam memberikan manfaat bagi lingkungan sekitar. ',
     '', '', '{}'::text[], '', 'active', 2),
    ('TEOREMA', 'Ta''aruf Edukasi Orientasi Jurusan Pendidikan Matematika', 'Orientasi', null, 'Sep–Okt 2025', '',
     'TEOREMA merupakan bentuk pembinaan mahasiswa baru untuk menumbuhkan kesadaran spiritual, intelektual, dan sosial melalui pengalaman belajar yang menyeluruh. Program kerja ini diorientasikan pada penanaman nilai beradab, berwawasan, kreatif, serta bersinergi agar mahasiswa mampu berkembang secara utuh. Dengan begitu, TEOREMA menjadi sarana menanamkan nilai keislaman, pendidikan, dan keorganisasian sebagai fondasi awal berproses di HIMATIKA.',
     '', '', '{}'::text[], '', 'active', 3),
    ('STUKOM', 'Studi Komparatif: HIMATIKA UIN X HIMATIKA ITB X GUMATIKA IPB', 'Studi Banding', null, '', '',
     'Studi Komparatif merupakan kegiatan kunjungan dan forum diskusi yang diselenggarakan HIMATIKA UIN Sunan Gunung Djati sebagai sarana pertukaran gagasan, pengalaman, serta wawasan keorganisasian dengan himpunan mahasiswa lain. Kegiatan ini difokuskan pada pemaparan program kerja, sistem kepengurusan, dan manajemen organisasi guna membandingkan serta mengambil praktik-praktik terbaik yang dapat diadaptasi, sehingga tercipta hubungan kelembagaan yang harmonis dan peluang kerja sama yang berkelanjutan.',
     '', '', '{}'::text[], '', 'active', 4),
    ('GAMMA FEST', 'Generation of Mathematics Education Festival', 'Festival', null, 'Okt–Des 2025', '',
     'GAMMA FEST adalah event terakhir yang diselenggarakan oleh HIMATIKA sekaligus sebagai perayaan milad HIMATIKA UIN SGD Bandung.',
     '', '', '{}'::text[], '', 'active', 5);
  end if;

  if not exists (select 1 from public.explores) then
    insert into public.explores
      (title, tag, thumbnail_url, link, time_label, published_at, status, sort_order)
    values
    ('🎙 [HP #S02/E01] Kenalan Lebih Dekat Dengan Kabinet ESCALOGIA', 'Podcast', 'https://i.ytimg.com/vi/RLXIbPMXWnM/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLBZ3HNFluAUG2sfRcKm28G7xkVm7Q', 'https://youtu.be/RLXIbPMXWnM?si=PvoV6vsnc4tPj077', '11 Mei 2025', null, 'published', 13),
    ('Implementasi Program Makan Bergizi Gratis: Antara Harapan dan Tantangan', 'Artikel', 'https://mmc.tirto.id/image/otf/1240x0/2025/01/13/img-20250113-wa0012_ratio-16x9.jpg', 'https://himatikauinsgd.medium.com/implementasi-program-makan-bergizi-gratis-antara-harapan-dan-tantangan-673c92aa4e54', '24 Mei 2025', null, 'published', 12),
    ('MatLib: Matematika Library', 'MatLib', '', 'https://sites.google.com/view/mathlib-himatika/', 'Jan-Des', null, 'published', 11),
    ('[AFTER MOVIE – ABSOLUTE HIMATIKA 2025]', 'Video', 'https://i.ytimg.com/vi/vjPsl5nw7Fg/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLC1EvnkmIzMXiyO3W9RQ5LsPeqxYg', 'https://youtu.be/vjPsl5nw7Fg?si=i1Zd81z1YzopVTwj', 'Apr-Mei', null, 'published', 10),
    ('Indonesia Diterjang Badai PHK: Berenang atau Tenggelam?', 'Artikel', 'https://beritabaru.co/wp-content/uploads/2024/09/demo_buruh_tolak_phk_massal.jpg', 'https://himatikauinsgd.medium.com/indonesia-diterjang-badai-phk-berenang-atau-tenggelam-659b3dcb8fec', '24 Mei 2025', null, 'published', 9),
    ('[AFTER MOVIE – HIMATIKA Mengabdi 2025]', 'Video', 'https://i.ytimg.com/vi/ETuY2fCgCz8/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDcXRdFkIZ5l9b5rFr_7WkJOBkUmA', 'https://youtu.be/ETuY2fCgCz8?si=YKxoY7HxpaKq_srJ', 'Jun-Jul', null, 'published', 8),
    ('🎙 [HP #S02/E02] Ngobrol Tentang Self Awareness', 'Podcast', 'https://i.ytimg.com/vi/YHCfs8XJe6A/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLAMp7M_AYLfORRsB_0JR8c3q_uFbw', 'https://youtu.be/YHCfs8XJe6A?si=csqO3e8UMqX8zbds', '12 Nov 2025', null, 'published', 7),
    ('Kenakalan Remaja dan Jalan Militer: Solusi atau Sementara?', 'Artikel', 'https://asset.kompas.com/crops/S1bhYug8CXtHHt4xOrvOMnLI2Hg=/0x0:4160x2773/1200x800/data/photo/2025/05/05/68181d1e0ef1f.jpg', 'https://himatikauinsgd.medium.com/kenakalan-remaja-dan-jalan-militer-solusi-atau-sementara-5a130aa80cac', '25 Mei 2025', null, 'published', 6),
    ('[AFTER MOVIE – TEOREMA 2025]', 'Video', 'https://i.ytimg.com/vi/PQ5KT2fKVDo/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLBKdismmFT_CfeN1Ijnb7hmb2bNdA', 'https://youtu.be/PQ5KT2fKVDo?si=7GwvVCVLwSu56kTW', 'Sep-Okt', null, 'published', 5),
    ('🎙 [HP #S02/E03] Berbincang Tentang Self Improvement', 'Podcast', 'https://i.ytimg.com/vi/9bAfe1PPu44/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLC53CyY8NkVcQQSLERYzaWyW4ZNVA', 'https://youtu.be/9bAfe1PPu44?si=OrIUIvmFKY9svOOP', '15 Des 2025', null, 'published', 4),
    ('🎙 [HP #S02/E04] Sharing Session Horror Story', 'Podcast', 'https://i.ytimg.com/vi/GtV6it19F6M/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDyzV5clzthmM468CMbIDVbErqlhw', 'https://youtu.be/GtV6it19F6M?si=GWpskbMM4w15XvEF', '15 Des 2025', null, 'published', 3),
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
   'Lebih dari Sekadar Angka', 'Kami adalah Keluarga',
   'HIMATIKA UIN Sunan Gunung Djati Bandung adalah wadah bagi mahasiswa Pendidikan Matematika untuk belajar, berkarya, dan mengabdi sejak 1999.',
   'Lihat Kegiatan Kami', '',
   'Sejak berdiri pada 2 Desember 1999, HIMATIKA UIN Sunan Gunung Djati Bandung menjadi ruang tumbuh bagi mahasiswa Pendidikan Matematika tempat untuk mengasah akademik, menumbuhkan kreativitas, dan berkontribusi bagi masyarakat melalui semangat Tridarma Perguruan Tinggi.',
   '“Mewujudkan HIMATIKA yang Unggul, Optimal, serta Transformatif melalui kinerja yang Efisien dan Bersinergi.”',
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
