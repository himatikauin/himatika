# Rekonsiliasi Backend Supabase — HIMATIKA

**Tanggal pemeriksaan:** 17 Desember 2026  
**Cakupan:** Lima migration lokal, skrip pemulihan gambar opsional, dokumen/backend lokal, frontend, dan metadata Supabase MCP. Seluruh pemeriksaan MCP bersifat read-only; tidak ada SQL perubahan atau migration yang dijalankan.

## 1. Ringkasan hasil

- Project terhubung: ref `mzbzjsgxldduyhpnxxii`, URL `https://mzbzjsgxldduyhpnxxii.supabase.co`.
- Repository memiliki rancangan CMS dalam migration 001–005 dan Edge Function lokal `imagekit`.
- Project aktual tidak memiliki tabel/policy aplikasi di `public`, bucket Storage, atau Edge Function terdaftar. `list_migrations` juga mengembalikan daftar kosong.
- README mengarahkan SQL dijalankan manual melalui SQL Editor. Karena eksekusi manual tidak selalu masuk ke riwayat migration CLI, metadata kosong sendiri tidak membuktikan sejarah eksekusi. Namun, schema aplikasi saat ini tidak terlihat pada project ini.
- Frontend telah memiliki client, API tabel, fallback, dan login Auth; operasi tersebut mengharapkan schema yang belum tersedia.
- `supabase/.env.example` tidak ditemukan meskipun dirujuk README. Source mengimpor `@supabase/supabase-js`, tetapi paket itu tidak ada di `package.json` maupun `package-lock.json` yang diperiksa.
- Rancangan menggunakan ImageKit untuk gambar, bukan Supabase Storage. Fungsi ImageKit lokal belum terdaftar pada project aktual.

## 2. Inventaris migration

| File | Perubahan utama |
|---|---|
| `001_himatika_schema.sql` | Mengaktifkan pgcrypto; tabel admin_users, site_settings, events, explores; fungsi staf/timestamp, trigger, index, RLS/policies, grants, dan seed CMS awal. |
| `002_himatika_profile_ukb.sql` | Role admin/editor; tambahan kolom settings/events; tabel departments, org_members, ukb; index, trigger, policies/grants dan seed UKB. |
| `003_himatika_event_detail.sql` | Kolom detail dan pendaftaran event; fungsi dan trigger slug; backfill slug, URL/slug checks, unique slug index. Tidak mengubah policies. |
| `004_himatika_profile_structure.sql` | Tanggal berdiri, struktur DPH/bidang, tabel programs, relasi/index/trigger/RLS/policies, seed DPH; menghapus core_values bila ada. |
| `005_himatika_media_assets.sql` | Tabel metadata media ImageKit dan policies staf; secara eksplisit menyatakan Storage Supabase tidak digunakan aplikasi. |

### Tabel dan kolom akhir yang direncanakan

Tipe ditulis penuh atau ringkas: `uuid`, `text`, `integer`, `boolean`, `date`, `timestamptz`, `text[]`, `jsonb`.

| Tabel | Kolom akhir (PK ditandai) |
|---|---|
| `admin_users` | `user_id uuid` **PK/FK** → auth.users(id), ON DELETE CASCADE; `created_at timestamptz`; `role text` |
| `site_settings` | `id integer` **PK**; `org_name, cabinet_name, cabinet_period, cabinet_motto, cabinet_description, cabinet_logo_url, hero_headline, hero_subheadline, hero_description, hero_cta_label, hero_image_url, about_text, vision, contact_intro, contact_address, contact_whatsapp, contact_email, maps_embed_url, history_text, department_profile, logo_url, favicon_url, org_chart_url, highlight_text, highlight_url text`; `missions text[]`; `socials jsonb`; `founded_date date`; `updated_at timestamptz` |
| `events` | `id uuid` **PK**; `title, theme, category, date_label, location, description, cover_url, logo_url, aftermovie_url, status, registration_url, volunteer_url, slug, event_time, participants, contact text`; `event_date date`; `gallery_urls, objectives, highlights text[]`; `registration_open, volunteer_open boolean`; `sort_order integer`; `created_at, updated_at timestamptz` |
| `explores` | `id uuid` **PK**; `title, tag, thumbnail_url, link, time_label, status text`; `published_at date`; `sort_order integer`; `created_at, updated_at timestamptz` |
| `departments` | `id uuid` **PK**; `name, description, slug, kind, logo_url text`; `responsibilities text[]`; `sort_order integer`; `created_at, updated_at timestamptz` |
| `org_members` | `id uuid` **PK**; `name, position, period, photo_url text`; `department_id uuid` nullable FK → departments(id), ON DELETE SET NULL; `sort_order integer`; `created_at, updated_at timestamptz` |
| `ukb` | `id uuid` **PK**; `code, name, former_name, description, cover_url text`; `gallery_urls text[]`; `sort_order integer`; `created_at, updated_at timestamptz` |
| `programs` | `id uuid` **PK**; `department_id uuid NOT NULL` FK → departments(id), ON DELETE CASCADE; `event_id uuid` nullable FK → events(id), ON DELETE SET NULL; `title, description, period, status, achievement text`; `gallery_urls text[]`; `sort_order integer`; `created_at, updated_at timestamptz` |
| `media_assets` | `id uuid` **PK**; `file_id, url, file_path, folder text`; `created_by uuid` nullable FK → auth.users(id), ON DELETE SET NULL; `created_at timestamptz` |

### Index, constraint, relasi

| Objek | Definisi migration |
|---|---|
| FK user | admin_users.user_id → auth.users.id (CASCADE); media_assets.created_by → auth.users.id (SET NULL). |
| FK organisasi | org_members.department_id → departments.id (SET NULL); programs.department_id → departments.id (CASCADE); programs.event_id → events.id (SET NULL). |
| Index sorting | events(status, sort_order); explores(status, sort_order); org_members(department_id), org_members(period, sort_order); programs(department_id, sort_order). |
| Unique index | events.slug; departments.slug; satu department kind=dph (unique partial index). |
| Unique kolom | ukb.code; media_assets.file_id dan media_assets.url. |
| Check utama | settings id=1, maps URL HTTPS/kosong, socials JSON array; judul event/explore nonkosong; event status active/archived, URL HTTP(S), slug lowercase-hyphen; explore status draft/published dan link HTTP(S); department kind dph/bidang; slug format; program status planned/ongoing/done; UKB code 2–10 huruf besar/angka; media URL HTTPS. |

### Perubahan per urutan

1. 001 membangun inti CMS, helper staf/timestamp, RLS, dan seed.
2. 002 menambah role, atribut profil/event, data department/pengurus/UKB.
3. 003 menambah detail event dan slug, termasuk UPDATE untuk backfill slug kosong ketika migration dijalankan.
4. 004 menambah struktur profil/program, backfill slug dan seed DPH; juga DROP COLUMN core_values bila kolom ada.
5. 005 menambah pencatatan metadata aset ImageKit.

Walau migration menyebut dirinya idempotent, seed, backfill, UPDATE, dan penghapusan kolom kondisional tetap memiliki efek terhadap data/schema. Tinjau target dan backup sebelum penerapan.

## 3. RLS, policies, functions, triggers

Semua tabel aplikasi direncanakan memakai RLS.

| Tabel | Policy baca | Policy tulis |
|---|---|---|
| admin_users | authenticated hanya user_id=auth.uid() | Tidak ada policy mutasi klien; allowlist dikelola melalui jalur admin tepercaya. |
| site_settings | anon dan authenticated | Full admin saja untuk semua operasi. Policy admin penuh mengganti policy manage awal di migration 001. |
| events | Publik membaca active; staf dapat membaca semua | Admin/editor authenticated mengelola semua. |
| explores | Publik membaca published; staf dapat membaca semua | Admin/editor authenticated mengelola semua. |
| departments, org_members, ukb, programs | Publik dan authenticated membaca semua | Admin/editor authenticated mengelola semua. |
| media_assets | Hanya authenticated staf | Staf dapat select/insert/delete; tidak dirancang update. |

Helper: `is_himatika_admin()` (staf admin/editor), `himatika_role()`, `is_himatika_full_admin()`, `himatika_touch_updated_at()`, `himatika_fill_event_slug()`, dan `himatika_fill_department_slug()`. Trigger timestamp dipasang pada settings, events, explores, departments, org_members, ukb, programs. Trigger slug dipasang pada events dan departments.

## 4. Skrip pemulihan gambar opsional

`supabase/optional/restore_event_images.sql` bukan migration wajib. Skrip mengharuskan placeholder endpoint diganti dengan URL HTTPS ImageKit yang benar, lalu mengisi URL cover/logo/galeri untuk event tertentu dan hero image hanya saat target masih kosong. Skrip melakukan UPDATE dan memerlukan tabel/kolom serta data target migration inti. Tidak dijalankan. Verifikasi endpoint, cadangan aset, dan data target sebelum pemilik proyek menyetujui penggunaannya.

## 5. Kondisi aktual Supabase dan perbandingan

MCP read-only terbaru pada project ref di atas mengembalikan:

| Area | Hasil aktual |
|---|---|
| `list_migrations` | `migrations: []` |
| Tabel `public` verbose | `tables: []` |
| Policies dan status RLS untuk tabel `public` | Tidak ada tabel; policies kosong |
| `storage.buckets` | Kosong |
| `list_edge_functions` | `functions: []` |

| Rancangan setelah 001–005 | Project aktual | Penilaian |
|---|---|---|
| 9 tabel: admin_users, site_settings, events, explores, departments, org_members, ukb, programs, media_assets | 0 tabel public | Rancangan tidak tercermin pada schema aktual. |
| RLS/policies pada semua tabel aplikasi | Tidak ada tabel/policy public | Belum ada kontrol akses aplikasi yang dapat diverifikasi. |
| Lima migration lokal | Metadata migration kosong | Tidak tercatat oleh MCP. Karena README memakai SQL Editor, metadata kosong tidak bisa memastikan apakah pernah dijalankan manual/kemudian dihapus. |
| Edge Function imagekit | Tidak ada fungsi terdaftar | Source lokal tersedia; deployment tidak ada/tidak terkonfirmasi. |
| Storage bucket | Tidak diperlukan desain terbaru | Bucket kosong sejalan dengan penggunaan ImageKit. README menyebut himatika-media hanya sisa versi awal opsional. |

Tidak boleh menganggap ini project target tanpa konfirmasi ref/environment pemilik. Saat pemeriksaan, tabel yang diharapkan memang tidak tersedia di project ini.

## 6. Konfigurasi backend lokal

- README meminta project terpisah, menjalankan SQL melalui Dashboard/SQL Editor secara berurutan 001–005, membuat user Auth tanpa signup publik, lalu memasukkan user ke admin_users sebagai admin/editor.
- README melarang service_role di frontend dan menempatkan private key ImageKit sebagai Supabase Function secret.
- `supabase/.env.example` tidak ditemukan di lokasi yang disebut README.
- Fungsi Deno `imagekit` memakai Supabase JS v2, secret ImageKit private/public, URL dan anon key Supabase, serta opsional `ALLOWED_ORIGIN`.
- Aksi sign memberikan signature/token upload default 300 detik. Aksi delete memvalidasi fileId dan memastikan file tercatat di media_assets. Handler meneruskan JWT user ke RPC is_himatika_admin; private key tetap di sisi fungsi.
- Upload browser mengirim berkas langsung ke ImageKit; batas source adalah PNG/JPG/WebP dan 5 MB. URL/fileId kemudian dicatat ke media_assets untuk cleanup terkontrol.
- CORS default handler adalah `*` bila ALLOWED_ORIGIN tidak diatur. Autentikasi dan pengecekan staf tetap diterapkan, tetapi origin produksi sebaiknya dikonfigurasi eksplisit.
- Beberapa komponen memakai endpoint ImageKit hardcoded `https://ik.imagekit.io/mddeta8rw`; restore SQL memakai placeholder endpoint lain. Konfirmasikan endpoint kanonis sebelum pemulihan aset.
- Tidak ada Storage bucket yang dibuat oleh kelima migration. Ini disengaja karena ImageKit digunakan untuk file.

## 7. Integrasi frontend

| Area | Temuan source |
|---|---|
| Client | `src/lib/supabase.js` membuat client dari VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY; konfigurasi auth menyimpan/refres sesi. Tanpa env, client null dan konten fallback digunakan. Nilai env aktual tidak dibaca. |
| API | `src/lib/himatikaApi.js` dan `src/lib/api/*` mengakses semua tabel: site_settings, events, explores, ukb, departments, org_members, programs, media_assets; RPC is_himatika_admin dan himatika_role. |
| Auth | `src/lib/auth.js` memiliki email/password sign-in, cek role via RPC, sign-out user tanpa role, session retrieval dan listener. Tidak terlihat signup publik pada modul ini. |
| Fallback | `src/data/fallback.js` menyediakan konten publik bila client tidak dikonfigurasi/query gagal; panel admin memerlukan Supabase. |
| ImageKit | Komponen merender gambar dengan imagekitio-react dan endpoint statis; modul shared menginvoke Edge Function untuk sign/delete dan mengunggah langsung. |
| Paket | `@supabase/supabase-js` diimpor source tetapi tidak dideklarasikan dalam package.json/lockfile. README menyuruh install paket itu dan react-router-dom, namun keduanya tidak tercantum pada manifest saat audit. |

Nama tabel frontend selaras dengan tabel yang didefinisikan migration. Field event yang dipakai seperti slug, objectives, registration_*, volunteer_* memang ditambahkan dalam migration 003. Kecocokan tersebut hanya antara source dan rancangan lokal, bukan project aktual yang kosong.

## 8. Temuan keamanan

1. Tidak ada tabel aplikasi/policy aktual; akses browser belum dapat digunakan dengan rancangan tersebut.
2. Fungsi SECURITY DEFINER diberikan EXECUTE kepada anon dan authenticated. Review kembali kebutuhan grant serta hardening search_path/hak owner sebelum deploy.
3. Migration menyatakan admin_users yang berbagi dengan proyek waroeng dapat menjadikan admin lama sebagai admin HIMATIKA. README sendiri menyarankan project terpisah; jangan berbagi allowlist tanpa keputusan eksplisit.
4. Migration 004 dapat menghapus data core_values jika kolom tersebut ada.
5. Private key ImageKit tidak boleh masuk frontend; jangan membaca atau menyalin secret ke .env browser. Atur ALLOWED_ORIGIN sesuai domain produksi.
6. Supabase JS yang tidak tercantum dalam manifest membuat integrasi tidak reproducible pada install bersih.
7. Jangan menambah bucket atau memindah file ke Storage tanpa desain policy baru; kebutuhan migration saat ini dilayani ImageKit.

## 9. Gap integrasi

| Gap | Dampak |
|---|---|
| Tabel dan policies tidak ada pada public | Query frontend yang terhubung akan gagal; fallback hanya mencakup tampilan publik. |
| Riwayat migration kosong | Urutan penerapan tidak bisa dibuktikan dari metadata MCP; metode SQL Editor dapat tidak tercatat di sana. |
| Edge Function belum terdaftar | Upload/delete ImageKit admin belum tersedia pada project aktual. |
| File .env.example hilang | Setup sebagaimana README tidak dapat diikuti dari contoh env yang disebut. |
| Dependency Supabase hilang dari manifest | Reproducible install/import tidak terjamin. |
| Env frontend tidak diverifikasi | Belum tahu apakah build lokal diarahkan ke project ref yang diaudit. |
| Endpoint ImageKit berbeda/placeholder | Risiko memilih akun/asset yang salah pada pemulihan konten. |

## 10. Rekomendasi implementasi

1. Konfirmasi project ref/environment target dengan pemilik.
2. Tinjau migration 004 (penghapusan core_values), fungsi SECURITY DEFINER, grants RPC, dan CORS sebelum deployment.
3. Setelah persetujuan, siapkan backup dan rencana penerapan 001–005 dengan verifikasi FK, RLS, policies, index, dan pencatatan migration. Jangan jalankan dari laporan ini.
4. Selaraskan dependency manifest dengan import @supabase/supabase-js dan sediakan contoh env aman berisi placeholder URL serta anon/publishable key saja.
5. Verifikasi env frontend cocok dengan project target; setelah skema disetujui, uji baca publik, login staf, dan penolakan akses nonstaf.
6. Deploy Edge Function hanya setelah schema media_assets/RPC tersedia; simpan secrets melalui Function secrets, tetapkan origin produksi, lalu uji upload/delete dengan aset uji.
7. Tetapkan endpoint ImageKit dan validasi cadangan sebelum memutuskan apakah skrip restore opsional akan digunakan.

## 11. Pertanyaan untuk pemilik proyek

1. Apakah ref `mzbzjsgxldduyhpnxxii` benar project HIMATIKA target?
2. Apakah migration pernah dijalankan manual via SQL Editor, lalu schema dihapus/reset?
3. Jika core_values ada di target, bolehkah nilainya dihapus atau harus dipertahankan?
4. Apakah admin_users harus eksklusif untuk HIMATIKA? Siapa admin/editor awal yang berwenang?
5. Apakah endpoint ImageKit `mddeta8rw` masih resmi, dan endpoint mana yang menjadi sumber asset final?
6. Apakah dependency @supabase/supabase-js yang belum ada pada manifest memang belum ditambahkan?
7. Apa domain frontend produksi untuk ALLOWED_ORIGIN?

---

**Status:** Audit selesai. Tidak ada perubahan database, Supabase, source aplikasi, dependency, atau kredensial. Berhenti di tahap laporan dan menunggu persetujuan sebelum implementasi backend.

