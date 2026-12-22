# Rencana Eksekusi Migration Supabase HIMATIKA

**Tanggal review:** 18 Desember 2026  
**Target:** `mzbzjsgxldduyhpnxxii`  
**Status:** Review lokal saja. Tidak ada SQL yang dijalankan dan tidak ada file migration/source yang diubah.

## Ringkasan

Remote diverifikasi read-only: tidak ada tabel aplikasi pada schema `public` dan MCP tidak mencatat migration aplikasi. Lima migration lokal membentuk CMS untuk pengaturan situs, acara, eksplorasi, organisasi, UKB, program kerja, serta pencatatan media ImageKit. Urutan file yang dimaksud adalah 001 → 002 → 003 → 004 → 005.

Migration 004 direvisi untuk mempertahankan `core_values`. Migration 002 direvisi agar role yang ditambahkan untuk baris allowlist existing bernilai `editor`, bukan `admin`; promosi admin dilakukan eksplisit setelah verifikasi akun. Pola `IF NOT EXISTS`/`CREATE OR REPLACE` bukan jaminan aman pada schema yang berbeda: tabel existing tidak otomatis diselaraskan dan seed/update tetap dapat mengubah data.

## Inventaris per migration

| Migration | Tujuan dan objek utama | Dependensi | Risiko data / operasi | Fresh DB dan rerun |
|---|---|---|---|---|
| **001 `himatika_schema`** | Mengaktifkan `pgcrypto`; membuat `admin_users`, `site_settings`, `events`, `explores`; fungsi `is_himatika_admin()` dan `himatika_touch_updated_at()`; trigger `*_touch`; index status/urutan; RLS dan policies publik/staf; grants; seed acara, eksplorasi, dan pengaturan. | Supabase `auth.users`, `auth.uid()`, role `anon`/`authenticated`, Postgres. | Tidak ada `DELETE`, `TRUNCATE`, atau `DROP TABLE`. Menghapus/membuat ulang trigger dan policy bernama sama. Seed acara/eksplorasi hanya ketika tabel kosong; baris setting memakai `ON CONFLICT DO NOTHING`. Pembuatan FK `admin_users.user_id` dengan `ON DELETE CASCADE` berarti penghapusan user Auth menghapus baris allowlist terkait. Jika `admin_users` telah dipakai project lain, 001 tidak menyelaraskan tabel existing; perlu review kompatibilitas. | Pada database tanpa tabel aplikasi, urutan objek internal tampak sesuai. Rerun seed umumnya tidak menggandakan seed, tetapi tabel/policy existing yang berbeda tidak otomatis direkonsiliasi. |
| **002 `profile_ukb`** | Menambahkan `admin_users.role`; fungsi RPC `himatika_role()` dan `is_himatika_full_admin()`; kolom profil tambahan pada `site_settings`, pendaftaran pada `events`; membuat `departments`, `org_members`, `ukb`; FK/index; trigger `updated_at`; RLS/policies/grants; seed empat UKB. | 001: tabel, `himatika_touch_updated_at()`, `is_himatika_admin()`. | Tidak ada `DELETE`/`TRUNCATE`. Mengganti policy pengaturan situs dan membuat ulang policy lain. Role baru default `editor`, membatasi eskalasi untuk allowlist existing; promosi `admin` wajib eksplisit dan terverifikasi. `org_members.department_id` memakai `ON DELETE SET NULL`. Seed UKB `ON CONFLICT (code) DO NOTHING`. | Fresh DB sesuai dependensi 001. Rerun tidak mengubah role existing karena kolom sudah ada; perubahan default hanya berlaku saat penambahan kolom. |
| **003 `event_detail`** | Menambahkan slug, tujuan, waktu, peserta, sorotan, kontak, URL/status volunteer; fungsi `himatika_fill_event_slug()`; trigger `events_slug_fill`; validasi dan unique index slug. | 001–002: tabel `events`, kolom judul, UUID, dan pendaftaran. | Tidak ada DROP/DELETE/TRUNCATE. Menjalankan `UPDATE events SET slug = '' WHERE slug = ''`; trigger mengisi slug untuk baris lama yang kosong. Bisa gagal bila data existing menghasilkan pelanggaran check/unique atau bentrok tidak tertangani. | Fresh DB aman setelah 001–002. Rerun mempertahankan slug yang sudah terisi; baris kosong akan diproses lagi. |
| **004 `profile_structure`** | Menambahkan `founded_date`; struktur `departments` (slug, kind, logo, responsibilities), fungsi/trigger pengisi slug; constraint/index unik dan satu DPH; membuat `programs` dengan FK; RLS/policies/grants; seed DPH. | 001–003: `site_settings`, `departments`, `events`, utilitas trigger, fungsi staf. | DROP `core_values` telah dihapus dari file lokal; kolom/data yang mungkin ada dipertahankan. Tetap ada `UPDATE site_settings` untuk tanggal berdiri dan `UPDATE departments SET slug = '' WHERE slug = ''` agar trigger mengisi slug. Seed DPH hanya bila belum ada. Unique index dapat gagal bila data existing duplikat. | Fresh DB dan rerun tidak menghapus `core_values`. Periksa keberadaan/nilai kolom setelah tabel tersedia untuk memastikan kompatibilitas dan preservasi. |
| **005 `media_assets`** | Membuat `media_assets` dengan `file_id`, URL, path, folder, `created_by` FK ke Auth, waktu; RLS/policies read/insert/delete staf; grants. | 001 `is_himatika_admin()` dan Supabase Auth; dimaksudkan sesudah 004. | Tidak ada operasi penghapusan data. Mengaktifkan RLS dan drop/recreate tiga policy bernama sama. Tidak membuat bucket Storage; media disimpan di ImageKit. | Aman pada schema kosong setelah prasyarat. Rerun memakai `CREATE TABLE IF NOT EXISTS`, tetapi tidak memperbaiki tabel existing yang berbeda. |

### Fungsi, policy, trigger, dan relasi yang direncanakan

- **RPC/fungsi:** `is_himatika_admin()`, `himatika_role()`, `is_himatika_full_admin()`, `himatika_touch_updated_at()`, `himatika_fill_event_slug()`, `himatika_fill_department_slug()`.
- **Trigger:** `site_settings_touch`, `events_touch`, `explores_touch`, `departments_touch`, `org_members_touch`, `ukb_touch`, `events_slug_fill`, `departments_slug_fill`, `programs_touch`.
- **Relasi utama:** `admin_users.user_id → auth.users.id` (cascade); `org_members.department_id → departments.id` (set null); `programs.department_id → departments.id` (cascade); `programs.event_id → events.id` (set null); `media_assets.created_by → auth.users.id` (set null).
- **RLS:** konten publik hanya membaca settings, acara active, eksplorasi published, serta profil/UKB/program; staf mengelola konten; hanya full admin mengubah settings; media hanya staf.

## Kesesuaian dengan frontend dan PRD

- `auth.js` memanggil `is_himatika_admin` dan `himatika_role`; keduanya dibuat pada migration 001/002.
- API acara memakai kolom `slug`, `objectives`, `event_time`, `participants`, `highlights`, `contact`, `volunteer_*`, pendaftaran dan kolom gambar; kolom tersebut tersedia setelah 001–003.
- API eksplorasi memakai `title`, `tag`, `thumbnail_url`, `link`, `time_label`, `published_at`, `status`, `sort_order`; tersedia pada 001.
- API organisasi memakai `departments` (`slug`, `kind`, `logo_url`, `responsibilities`), `org_members`, dan `programs`; tersebar di 002/004.
- API UKB memakai kolom yang disediakan 002.
- Settings API menggunakan `founded_date` (004), kolom dari 001/002, serta update/upsert satu baris `id=1`.
- Media API membaca/menulis/menghapus metadata `media_assets` dan meminta signing/deletion ke Edge Function; tabel tersedia di 005. Edge Function juga membutuhkan RPC staf dari 001 dan akses RLS media dari 005.
- PRD menetapkan media gambar ImageKit, PNG/JPG/WebP maksimal 5 MB. Migration 005 sesuai sebagai metadata saja; tidak menggunakan Supabase Storage. File non-gambar tidak termasuk lingkup PRD MVP.
- Admin menulis data ke tabel tersebut; publik yang sudah terhubung baru memakai beberapa domain. Integrasi halaman profil/settings publik dan kesiapan deployment merupakan pekerjaan frontend terpisah dari migration.

## Penanganan `core_values`

Pencarian lokal pada PRD dan source aplikasi tidak menemukan penggunaan `core_values`; migration 001 mendefinisikan `vision` dan `missions`. Migration 004 lokal kini mempertahankan kolom tersebut agar data historis yang mungkin ada tidak hilang dan kompatibilitas schema tidak diputus tanpa kebutuhan.

Namun, isi remote belum dapat diperiksa karena `site_settings` tidak ada pada schema `public` saat verifikasi 18 Desember. Tidak ada bukti lokal/remote yang cukup untuk menyatakan kolom tersebut aman dihapus atau bahwa tidak ada nilai yang perlu dipertahankan.

**Keputusan untuk file lokal:** statement DROP dihilangkan; kolom dan data tidak dihapus atau dimigrasikan. Jika kelak pemilik ingin menghapus kolom, lakukan review dan migration terpisah setelah penggunaan serta preservasi datanya diputuskan.

## Urutan dependensi

```text
001 schema dasar, admin, utilitas, RLS, seed
  └─ 002 role aman (default editor), profil/UKB, bidang dan pengurus
       └─ 003 detail event dan slug
            └─ 004 struktur profil dan program kerja  [core_values dipertahankan]
                 └─ 005 metadata media ImageKit
```

## Prasyarat sebelum eksekusi

1. Pemilik mengonfirmasi project ref target dan menyetujui penerapan database.
2. Ambil backup/snapshot sebelum migration; pastikan tidak ada tabel non-HIMATIKA dengan nama yang sama atau dependensi pada project.
3. Periksa apakah `admin_users` sudah dipakai layanan lain dan tentukan pemetaan role; jangan otomatis menganggap seluruh allowlist existing sebagai admin.
4. Pastikan file 004 yang akan dijalankan adalah versi lokal yang mempertahankan `core_values`; catat keberadaan/nilai kolom bila tabel tersedia.
5. Verifikasi seluruh baris `admin_users` sebelum migration 002; migration memberi role `editor` pada baris existing. Promosikan hanya akun terverifikasi melalui langkah terpisah yang disetujui.
6. Pastikan data lama tidak bertentangan dengan slug/unique index, serta periksa efek FK cascade pada departments, programs, dan akun Auth.
7. Tinjau policy/grant dengan kebutuhan akses frontend dan pastikan operator memiliki akses pemulihan.
8. Edge secrets/deploy bukan prasyarat menjalankan schema 001–004, tetapi dibutuhkan agar upload media berfungsi setelah 005.

## Urutan eksekusi dan verifikasi

Jalankan satu file per langkah melalui metode yang disetujui; hentikan bila terjadi error, jangan lanjut ke file berikutnya secara parsial.

| Setelah | Verifikasi yang disarankan |
|---|---|
| **001** | Pastikan empat tabel dasar, fungsi admin/timestamp, trigger, index, grants dan policy terbentuk; hitung seed; cek settings `id=1`; verifikasi role baca publik dan staf secara terkendali. |
| **002** | Pastikan existing allowlist mendapat role `editor`; promosi admin dilakukan eksplisit hanya setelah identitas diverifikasi. Uji RPC, tabel/kolom departments, members, UKB, FK/index, policy, dan seed UKB. |
| **003** | Pastikan kolom detail event, fungsi/trigger slug, check/index unik; validasi slug semua event dan tidak ada duplicate/empty. |
| **004** | Pastikan `core_values` tetap ada jika sebelumnya ada; cek founded_date, department slug/kind, satu DPH, tabel programs/FK, policy/RLS dan trigger; verifikasi jumlah baris sebelum/sesudah. |
| **005** | Pastikan tabel media, unique file_id/URL, FK `created_by`, RLS dan tiga policy. Uji baca staf dan penolakan anon dengan data uji yang disetujui; jangan unggah backup dalam tahap ini. |

### Query verifikasi read-only per tahap

Query berikut hanya `SELECT`; jalankan setelah masing-masing migration pada SQL Editor. Untuk migration history, `supabase_migrations.schema_migrations` mungkin tidak tersedia bila migration diterapkan manual melalui Dashboard; jangan menganggap tabel itu harus dibuat oleh aplikasi.

**001 — tabel dasar, RLS, fungsi, trigger, dan seed:**

```sql
select table_name from information_schema.tables
where table_schema = 'public' and table_name in ('admin_users','site_settings','events','explores')
order by table_name;
select table_name, column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name in ('admin_users','site_settings','events','explores')
order by table_name, ordinal_position;
select tablename, policyname, cmd, roles from pg_policies where schemaname = 'public'
order by tablename, policyname;
select routine_name, routine_type from information_schema.routines
where routine_schema = 'public' and routine_name in ('is_himatika_admin','himatika_touch_updated_at')
order by routine_name;
select tgname, relname from pg_trigger t join pg_class c on c.oid=t.tgrelid
join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and not t.tgisinternal order by relname, tgname;
select (select count(*) from public.events) as events,
       (select count(*) from public.explores) as explores,
       (select count(*) from public.site_settings) as settings;
```

**002 — role, profil, members, UKB, RPC:**

```sql
select role, count(*) from public.admin_users group by role order by role;
select routine_name, routine_type from information_schema.routines
where routine_schema='public' and routine_name in ('himatika_role','is_himatika_full_admin')
order by routine_name;
select table_name from information_schema.tables where table_schema='public'
and table_name in ('departments','org_members','ukb') order by table_name;
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid)
from pg_constraint where connamespace='public'::regnamespace and contype='f'
order by table_name::text, conname;
select code, count(*) from public.ukb group by code order by code;
```

**003 — event detail and slug uniqueness:**

```sql
select column_name, data_type from information_schema.columns
where table_schema='public' and table_name='events'
and column_name in ('slug','objectives','event_time','participants','highlights','contact','volunteer_url','volunteer_open')
order by column_name;
select count(*) filter (where slug is null or btrim(slug)='') as empty_slug,
       count(*)-count(distinct slug) as duplicate_slug_count from public.events;
select indexname, indexdef from pg_indexes where schemaname='public' and tablename='events'
order by indexname;
```

**004 — profil, program, preservasi `core_values`:**

```sql
select column_name, data_type from information_schema.columns
where table_schema='public' and table_name='site_settings'
and column_name in ('core_values','founded_date') order by column_name;
select count(*) as settings_rows,
       count(*) filter (where founded_date is not null) as founded_date_populated
from public.site_settings;
select kind, count(*) from public.departments group by kind order by kind;
select table_name from information_schema.tables where table_schema='public' and table_name='programs';
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid)
from pg_constraint where conrelid in ('public.programs'::regclass,'public.departments'::regclass)
and contype='f' order by table_name::text, conname;
```

Query di atas memeriksa keberadaan `core_values`, bukan isi sensitifnya. Jika kolom ada dan nilai perlu dipastikan, lakukan query yang disetujui pemilik dan batasi hasilnya pada jumlah baris/non-null atau sampel yang memang diperlukan; jangan menyalin data ke laporan tanpa kebutuhan.

**005 — metadata media dan policy:**

```sql
select column_name, data_type from information_schema.columns
where table_schema='public' and table_name='media_assets' order by ordinal_position;
select tablename, policyname, cmd, roles from pg_policies
where schemaname='public' and tablename='media_assets' order by policyname;
select conname, pg_get_constraintdef(oid) from pg_constraint
where conrelid='public.media_assets'::regclass order by conname;
select relname, relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and relname='media_assets';
```

Query verifikasi hanya menunjukkan struktur dan ringkasan. Uji role/RLS dengan anon, editor, dan admin membutuhkan sesi/akun uji yang disetujui; jangan menyisipkan akun atau data uji lewat query verifikasi ini.

## Pemulihan bila gagal

- Hentikan urutan pada migration yang gagal; simpan pesan error dan jangan mencoba rerun berulang sebelum memahami state parsial.
- Periksa katalog dan data read-only untuk mengidentifikasi statement yang sudah berhasil (Dashboard SQL Editor tidak selalu membungkus seluruh script dalam transaksi atomik).
- Gunakan snapshot/backup atau rencana pemulihan yang telah disetujui pemilik. Jangan menjalankan rollback DROP/DELETE/restore otomatis karena dapat menghapus perubahan yang sudah sah.
- Perbaikan migration dilakukan sebagai perubahan file terpisah setelah review; jangan mengedit sejarah migration remote tanpa rencana rekonsiliasi yang disepakati.
- Setelah pemulihan, ulangi verifikasi schema, data, RLS, FK, fungsi, dan trigger sebelum melanjutkan.

## Persetujuan yang masih dibutuhkan

- Persetujuan eksplisit pemilik sebelum menjalankan migration 001–005 pada remote.
- Jika suatu saat kolom `core_values` hendak dihapus, keputusan dan rencana migrasi data terpisah.
- Verifikasi daftar akun yang mendapat role `editor` saat 002 dan persetujuan terpisah untuk promosi akun tertentu menjadi `admin`.
- Persetujuan terpisah untuk secrets Edge Function, deployment, dan pengujian upload media.

Dokumen ini adalah rencana, bukan bukti bahwa migration atau perubahan remote sudah dilakukan.

## Persiapan operator final (18 Desember 2026)

### File migration yang disetujui untuk bahan review

Gunakan hanya file berikut dari workspace `supabase/migrations/`. Jangan menyalin isi migration dari `changes.md` atau chat; salinan itu hanya catatan historis dan bisa tertinggal.

| Urutan | Nama aktual di workspace | Status review | SHA-256 |
|---:|---|---|---|
| 1 | `001_himatika_schema.sql` | Tabel dasar, RPC, RLS/policies, trigger, index dan seed; target preflight public kosong. | `3C8753CD6C5A0DF3CA3DEBC489C6ECB1BDF7DE11427A0B4D084AFFA3B7007B46` |
| 2 | `002_himatika_profile_ukb.sql` | Default role editor saat kolom dibuat maupun sudah ada; role akun existing tidak diubah; RPC/RLS menolak role selain admin/editor. | `85F252219545031D35D69E46C0AE7AFDF85DE895244A535A0A8EACCD475B4523` |
| 3 | `003_himatika_event_detail.sql` | **Nama aktual file adalah `event_detail` singular**, bukan `event_details`; menambah kolom detail, trigger slug dan unique index. | `BC2803416F5F72B9123652B24E59EC41CC60FA828749CDEE2F84FBB73F9C7560` |
| 4 | `004_himatika_profile_structure.sql` | Membuat programs/struktur profil dan DPH; `core_values` dipertahankan. | `89F63CC39331F0D728108CE7DE2C332FCB319D1B906DF4C6A5BB2A685E561F35` |
| 5 | `005_himatika_media_assets.sql` | Metadata ImageKit, FK Auth, RLS dan policies staff. | `47AF841E2D02A8080783E4033CAD0789DEBB5D2F3CD389A35D89C09334386C6E` |

Hash dihitung dari file lokal yang ada saat persiapan ini dibuat. Operator sebaiknya hitung ulang sebelum menjalankan dan pastikan cocok dengan tabel di atas.

### Backup sebelum eksekusi

1. Pastikan project dashboard menunjukkan ref `mzbzjsgxldduyhpnxxii`; jangan mulai bila project ref berbeda.
2. Di Supabase Dashboard project HIMATIKA, buka bagian Database / Backups dan pastikan opsi backup/restore tersedia untuk paket project. Buat atau pastikan tersedia backup terbaru sebelum perubahan. Catat waktu, project ref, dan identitas backup; jangan menaruh kredensial di dokumen.
3. Jika Dashboard tidak menyediakan backup yang dapat dipulihkan untuk konfigurasi project ini, hentikan. Minta pemilik menyetujui metode backup alternatif yang mencakup data yang relevan sebelum migration.
4. Verifikasi file hasil backup benar-benar terunduh/tersedia dan tidak kosong. Untuk arsip PostgreSQL custom-format, `pg_restore --list <backup-file>` memeriksa keterbacaan katalog arsip; itu **belum** membuktikan restore sukses.
5. Bukti pemulihan yang kuat adalah restore-test pada project sementara terisolasi yang juga khusus HIMATIKA, lalu verifikasi schema, Auth/allowlist yang relevan, dan jumlah data. Pembuatan project/restore-test adalah operasi terpisah yang memerlukan persetujuan pemilik. Jangan gunakan project Waroeng.
6. Jangan menyatakan backup tersedia atau valid sebelum operator menyimpan artefak dan menjalankan pemeriksaan tersebut. Backup/restore belum dilakukan dalam tahap persiapan ini.

### Eksekusi bertahap di Supabase Dashboard

1. Minta persetujuan eksplisit pemilik atas eksekusi remote dan pastikan backup prerequisite di atas sudah terpenuhi.
2. Buka SQL Editor pada project HIMATIKA yang ref-nya sudah dicocokkan. Buka satu file lokal tepat sesuai urutan tabel di atas, tinjau nama/path dan SHA-256, salin hanya satu migration ke editor, lalu jalankan.
3. Tunggu sampai seluruh statement migration itu selesai. Jalankan query verifikasi read-only untuk tahap tersebut dari bagian sebelumnya. Simpan hasil/error di catatan eksekusi tanpa kredensial.
4. Lanjutkan ke file berikutnya hanya jika tidak ada error dan seluruh pemeriksaan tahap tersebut sesuai. Jangan jalankan semua file sebagai satu batch.
5. Setelah 005, verifikasi konsistensi schema seluruh tabel, RLS/policies, functions, triggers, foreign keys, grants dan migration state. Pengaturan secrets atau deploy Edge Function tetap tahap terpisah.

### Kondisi wajib berhenti

Hentikan proses dan jangan lanjut migration berikutnya jika:

- project ref tidak persis `mzbzjsgxldduyhpnxxii`, atau backup tidak tersedia/terverifikasi;
- ada tabel/kolom/constraint existing yang berbeda dari preflight atau file migration;
- migration menghasilkan error, statement berhenti di tengah, check/index/slug gagal, atau role existing tidak sesuai;
- query verifikasi menunjukkan policy/RLS, fungsi, FK, trigger, seed, atau row counts tidak seperti yang diharapkan;
- file/hash berbeda dari manifest lokal atau operator menemukan isi sumber berbeda dari review;
- Dashboard menunjukkan ada data/object HIMATIKA baru sejak preflight.

### Penanganan migration gagal

- Jangan langsung menjalankan ulang file atau lanjut ke tahap berikutnya. Dashboard SQL Editor bisa meninggalkan perubahan parsial jika script tidak dibungkus transaksi.
- Catat migration, statement/error pertama, waktu, project ref, dan hasil query metadata read-only. Jangan menyalin token atau connection string.
- Jangan melakukan rollback otomatis dengan DROP/DELETE/restore. Periksa state parsial dan konsultasikan hasilnya kepada pemilik/operator database.
- Lanjutkan hanya setelah ada rencana pemulihan yang disetujui dan status schema/data diverifikasi ulang. Jika perlu restore, gunakan backup tervalidasi dan persetujuan eksplisit karena restore dapat mengganti data setelah titik backup.

### Query verifikasi tambahan untuk operator

**002 — default role dan constraint** (SELECT only):

```sql
select column_default, is_nullable
from information_schema.columns
where table_schema='public' and table_name='admin_users' and column_name='role';
select conname, pg_get_constraintdef(oid), convalidated
from pg_constraint
where conrelid='public.admin_users'::regclass and contype='c';
select role, count(*) from public.admin_users group by role order by role;
```

**004 — periksa isi nilai core_values hanya jika query metadata memastikan kolom ada** (SELECT only):

```sql
select count(*) as rows_with_core_values
from public.site_settings
where core_values is not null;
```

Jangan jalankan query `core_values` bila query metadata sebelumnya menunjukkan kolom tidak ada.

**Keputusan tahap persiapan:** READY FOR OWNER APPROVAL. Migration belum dijalankan. Persetujuan ini tidak mencakup izin eksekusi remote; minta persetujuan terpisah sebelum langkah operator di atas dilakukan.

