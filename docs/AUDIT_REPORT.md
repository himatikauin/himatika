# AUDIT REPORT — Website HIMATIKA UIN SGD Bandung

**Tanggal audit:** 15 Desember 2026  
**Tahap:** 1 — Audit dan Analisis  
**Status:** Audit statis selesai; implementasi tidak diubah  
**Basis dokumentasi:** PRD Website HIMATIKA UIN SGD Bandung v1.4 (Draft), `CLAUDE.md`, `Design.md`, `design.token.css`.

> **Catatan nama arsip:** Instruksi menyebut `himatika-tahap1d.zip`, tetapi arsip backend yang tersedia pada sesi ini bernama `himatika-tahap1e.zip`. Audit backend di bawah merujuk pada arsip `himatika-tahap1e.zip`. Tidak diasumsikan bahwa arsip tersebut identik dengan file 1d.

## 1. Ringkasan Eksekutif

Proyek memiliki fondasi yang dapat digunakan untuk pengembangan lanjutan, tetapi belum terintegrasi. `himatika-main` masih berupa situs React satu halaman dengan data statis dan navigasi berbasis anchor. Backend pada `himatika-tahap1e` sudah menyediakan API modular, fallback data, autentikasi berbasis allowlist, migrasi SQL 001–005, serta Edge Function ImageKit. Dokumentasi produk sudah menjabarkan kebutuhan public website, admin dashboard, desain, keamanan, dan tahapan rilis secara rinci.

**Kesimpulan:** pertahankan `himatika-main` sebagai basis frontend, lalu integrasikan backend secara bertahap melalui `src/lib/himatikaApi.js`. Jangan langsung menyalin seluruh backend ke frontend tanpa penyesuaian. Tahap 2 belum siap dimulai sebelum laporan ini disetujui dan keputusan terbuka PRD yang memengaruhi implementasi diselesaikan.

### Status umum

| Area | Kondisi | Ringkasan |
|---|---|---|
| Dokumentasi | Siap sebagai acuan | PRD, CLAUDE, Design, token, dan mockup tersedia. PRD masih Draft v1.4. |
| Frontend | Perlu pengembangan signifikan | Komponen dasar ada, tetapi masih single-page, hardcoded, dan memakai gaya visual lama. |
| Backend/API | Fondasi tersedia | API domain, auth, fallback, SQL 001–005, dan ImageKit tersedia. |
| Integrasi | Belum dilakukan | Frontend belum memakai API backend; dependensi Supabase dan React Router belum ada. |
| Admin dashboard | Belum tersedia di frontend | Modul API CRUD ada, tetapi halaman admin, routing, layout, dan route guard belum ada. |
| QA | Parsial | Tes Edge Function lulus dengan opsi Node eksperimental; build/lint frontend dan tes database belum tervalidasi. |

## 2. Inventaris Arsip

| Arsip | Isi yang ditemukan | Catatan |
|---|---|---|
| `himatika-main.zip` | 33 entri: `src/App.jsx`, 11 komponen UI, 4 modul data, CSS, konfigurasi Vite, package manifest/lock, aset publik | Basis frontend yang diminta. |
| `himatika-tahap1e.zip` | 33 entri: `src/data/fallback.js`, `src/lib/himatikaApi.js`, 8 modul API domain, Supabase client, auth, migrasi 001–005, SQL opsional, Edge Function dan tes, `.env.example`, `.gitignore.example` | Nama berbeda dari `tahap1d` pada instruksi. Tidak ditemukan `package.json` backend. |
| `rule_web-Himatika.zip` | 6 entri: PRD, CLAUDE, Design, token CSS, `index-himatika.html` | Menjadi sumber kebenaran produk dan visual sesuai hierarki instruksi. |

## 3. Audit Frontend — `himatika-main`

### 3.1 Struktur dan fitur yang tersedia

| File/komponen | Kondisi saat audit |
|---|---|
| `App.jsx` | Menggabungkan seluruh bagian ke satu halaman; state modal acara dan active section dikelola di sini. |
| `Navbar.jsx` | Navigasi anchor Home/Profil/Eksplore/Event/Kontak, menu mobile, tombol Follow Us. Belum sesuai label/rute final PRD. |
| `Hero.jsx` | Hero dengan typewriter, parallax, dan gambar ImageKit; konten masih hardcoded. |
| `Profile.jsx` | Profil kabinet, deskripsi, visi-misi dari `kabinet.js`; belum memiliki daftar DPH/sembilan bidang atau detail bidang dinamis. |
| `ExploreSection.jsx`, `ExploreCard.jsx` | Menampilkan data eksplorasi statis; belum ada pencarian, filter kategori, pagination/load more yang dipersyaratkan. |
| `EventSection.jsx`, `EventCard.jsx`, `EventModal.jsx` | Menampilkan acara statis dan modal ringkasan/dokumentasi. Belum ada tanggal, status, detail route, pendaftaran peserta/volunteer, atau alur sesuai PRD. |
| `Contact.jsx` | Form Web3Forms, alamat, WhatsApp, Instagram, dan peta embed hardcoded. Belum bersumber dari pengaturan situs. |
| `Footer.jsx`, `icons.jsx` | Footer dan ikon dasar tersedia. |
| `src/data/event.js` | Data acara hardcoded; belum mempunyai model tanggal, kategori/status lengkap, slug, tujuan, kontak, atau link pendaftaran. |
| `src/data/explore.js` | Data eksplorasi hardcoded; sebagian thumbnail mengarah ke ImageKit lama atau sumber eksternal. |
| `src/data/kabinet.js` | Data kabinet, periode, visi-misi statis; beberapa properti seperti `moto` dan `deskripsi` bernilai `null`. |
| `src/data/socials.js` | Tautan sosial statis. |
| `src/index.css`, `src/index.js` | CSS dasar dan konfigurasi Tailwind lama berbasis global; belum memuat token desain HIMATIKA. `index.js` juga memblokir context menu dan shortcut keyboard tertentu. |
| `index.html` | Bahasa dokumen `en`, Tailwind CDN dimuat bersamaan dengan integrasi Vite/Tailwind, CSS inline dengan warna lama, dan dua entry module (`main.jsx`, `index.js`). |

### 3.2 Dependensi dan konfigurasi

Dependensi frontend saat ini mencakup React 19, Vite 7, Tailwind CSS v4, `@tailwindcss/vite`, Framer Motion, `imagekitio-react`, dan `@imagekit/react`.

Belum ditemukan dependensi:

- `@supabase/supabase-js` — diperlukan oleh backend.
- `react-router-dom` — diperlukan untuk rute publik, detail acara, UKB, login, dan admin.

`imagekitio-react` masih diimpor oleh `Hero.jsx`, `EventSection.jsx`, dan `EventModal.jsx`. `@imagekit/react` tercantum di manifest tetapi tidak ditemukan pemakaiannya pada kode yang diperiksa. CLAUDE/Design menetapkan penggunaan `<img>` biasa dan melarang SDK ImageKit frontend untuk implementasi baru; kedua paket ImageKit perlu dievaluasi/dihapus pada tahap migrasi komponen yang sesuai, bukan sebelum rencana disetujui.

### 3.3 Ketidaksesuaian terhadap PRD dan Design System

1. **Arsitektur halaman:** belum ada React Router; semua konten berada pada satu halaman dan anchor. Rute `/profil`, `/eksplorasi`, `/acara`, `/kontak`, `/acara/:slug`, serta rute detail UKB/bidang belum ada.
2. **Navigasi:** label yang ada masih `Home`, `Eksplore`, `Event`; target final adalah `Beranda`, `Profil`, `Eksplorasi`, `Acara`, `Kontak` dengan tombol `Hubungi`.
3. **Sumber data:** komponen mengambil data langsung dari `src/data/*.js`; tidak ada pemanggilan `himatikaApi.js`.
4. **Acara:** modal belum menerapkan seluruh ketentuan PRD. Tidak ditemukan penanganan tombol Escape, focus trap, pemulihan persis nilai `body.style.overflow`, atau navigasi ke halaman detail. Implementasi saat ini mengubah overflow ke `auto` ketika modal ditutup, bukan memulihkan nilai sebelumnya.
5. **Eksplorasi:** belum ada filter kategori, pencarian, grid 4×2 desktop/2 kolom seluler, dan tombol Muat lebih banyak.
6. **Profil:** belum ada dua bagian Profil, DPH, sembilan bidang, data pengurus per periode, tanggung jawab, maupun program kerja dinamis.
7. **Admin:** tidak ditemukan halaman login, dashboard, layout admin, route guard, atau antarmuka CRUD.
8. **Visual:** kelas lama memakai warna `brand-*`, `gray-*`, `red-*`, radius membulat, shadow blur, dan ukuran teks kecil. Ini bertentangan dengan Academic-Editorial Brutalism, palet ketat, sudut tajam, hard shadow, dan skala tipografi pada token.
9. **Typography:** belum ditemukan pemuatan dan pemetaan konsisten Cormorant Garamond serta Poppins sesuai token.
10. **Aset:** komponen memuat URL endpoint dan aset dari akun ImageKit lama yang secara eksplisit tidak boleh dijadikan rujukan baru.
11. **Aksesibilitas:** menu mobile belum terlihat memiliki atribut ARIA/keyboard behavior lengkap; modal belum memenuhi semua ketentuan aksesibilitas yang didokumentasikan.
12. **SEO/dokumen:** `index.html` masih `lang="en"`; belum ada pengelolaan metadata per halaman.

### 3.4 Temuan teknis tambahan

- `src/index.js` menonaktifkan context menu dan kombinasi shortcut keyboard. Ini bukan kontrol keamanan yang efektif dan mengganggu aksesibilitas/penggunaan browser; perlu dihapus saat refactor entrypoint dengan persetujuan.
- Tailwind CDN dimuat bersamaan dengan Tailwind CSS v4 melalui Vite. Dua jalur styling berpotensi menimbulkan duplikasi atau konflik dan sebaiknya disatukan pada integrasi.
- `Contact.jsx` menanam nilai Web3Forms access key langsung di kode. CLAUDE meminta pemindahan ke `VITE_WEB3FORMS_KEY`. Ini adalah key sisi klien, bukan service-role/private key, tetapi tetap perlu mengikuti konfigurasi yang ditetapkan.
- Beberapa tautan `target="_blank"` tidak disertai `rel="noopener noreferrer"` pada komponen yang diperiksa.
- `.gitignore` frontend belum mengecualikan `.env` dan `.env.*`; aturan ini diwajibkan CLAUDE.
- CSS memaksa `overflow-x: hidden`, yang dapat menyembunyikan penyebab overflow alih-alih memperbaiki layout responsif.
- Data konten organisasi yang sudah tertanam tidak boleh otomatis dianggap sebagai konten final. Data perlu dipindahkan melalui proses yang menjaga sumber dan validitasnya; bagian kosong harus mengikuti fallback/empty state, bukan direka.

## 4. Audit Backend — `himatika-tahap1e`

### 4.1 Struktur modul

| Modul | Tanggung jawab dan kemampuan yang ditemukan |
|---|---|
| `src/lib/supabase.js` | Membuat Supabase client hanya bila `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` tersedia; selain itu client `null`. |
| `src/lib/auth.js` | Login email/password, cek role melalui RPC, logout, baca sesi, dan subscription perubahan auth. User yang tidak terdaftar sebagai staf dikeluarkan. |
| `src/lib/himatikaApi.js` | Pintu tunggal akses data; mengekspor fungsi publik/admin per domain dan fallback seluruh konten. |
| `api/settings.js` | Mapping, baca dan simpan pengaturan situs; perubahan dibatasi lewat kebijakan admin penuh di database. |
| `api/events.js` | Mapping event, slug, pembagian tanggal WIB, pendaftaran peserta/volunteer, query publik/admin, CRUD dan pembersihan media. |
| `api/explores.js` | Mapping, query draft/published, CRUD, kategori, filter pencarian, konstanta grid 4×2. |
| `api/ukb.js` | Mapping dan CRUD UKB, validasi kode, URL, dan media. |
| `api/organization.js` | Mapping bidang/pengurus, preset jabatan, pengurutan anggota, `buildProfile`, CRUD bidang dan pengurus. |
| `api/programs.js` | Mapping, status program, CRUD, ketercapaian, dokumentasi, dan relasi acara. |
| `api/dashboard.js` | Menghitung statistik dashboard dari tabel Supabase. |
| `api/shared.js` | Helper client, unwrap error, validasi URL/tanggal/status, urutan, upload, penghapusan, dan pembersihan media. |
| `data/fallback.js` | Fallback settings, events, explores, UKB, departments, members, dan programs. |

### 4.2 Kesiapan terhadap kebutuhan PRD

- **Pintu tunggal API:** sudah tersedia di `src/lib/himatikaApi.js`.
- **Pemisahan domain:** sudah tersedia untuk settings, events, explores, UKB, organization, programs, dashboard, dan shared.
- **CamelCase/snake_case:** mapper domain mengubah record database menjadi objek aplikasi camelCase.
- **Fallback:** `fetchSiteContent()` mengembalikan konten fallback jika Supabase tidak dikonfigurasi atau salah satu pengambilan data gagal.
- **Autentikasi:** Supabase Auth dan allowlist `admin_users` sudah disediakan; fungsi `getCurrentRole()` membedakan `admin` dan `editor`.
- **Otorisasi:** fungsi database/RLS menjadi kontrol sebenarnya; pengaturan situs memakai `is_himatika_full_admin()`.
- **Event:** tanggal hari ini dihitung dalam zona `Asia/Jakarta`; helper `isUpcoming`, `canRegister`, `canVolunteer`, dan `groupEvents` tersedia.
- **Eksplorasi:** `exploreCategories`, `filterExplores`, `EXPLORE_GRID` (4×2), dan `EXPLORE_PAGE_SIZE` tersedia.
- **Profil:** `buildProfile`, `sortMembers`, dan `POSITION_PRESETS` tersedia. Pengurus/program dapat difilter per periode pada tahap penyusunan profil.
- **Media:** helper membatasi format PNG/JPG/WebP, batas 5 MB, folder upload, signed upload, pencatatan `media_assets`, dan cleanup.

### 4.3 Migrasi dan keamanan database

Migrasi yang ditemukan:

| Migrasi | Isi utama | Catatan |
|---|---|---|
| `001_himatika_schema.sql` | `admin_users`, `site_settings`, `events`, `explores`, fungsi staf dan kebijakan awal | RLS diaktifkan pada tabel inti. |
| `002_himatika_profile_ukb.sql` | Role admin/editor, fungsi `himatika_role`, `is_himatika_full_admin`, `departments`, `org_members`, `ukb` | Pengaturan situs dibatasi ke admin penuh. |
| `003_himatika_event_detail.sql` | Perluasan data acara, slug dan detail/pendaftaran | Tidak membuat tabel baru. |
| `004_himatika_profile_structure.sql` | Struktur bidang, DPH seed, tabel `programs`, kebijakan RLS | Program terhubung ke bidang dengan `ON DELETE CASCADE`; pengurus memakai `ON DELETE SET NULL`. |
| `005_himatika_media_assets.sql` | Tabel pencatatan file ImageKit | Hanya staf dapat membaca/menambah/menghapus catatan media. |

Pemeriksaan statis menunjukkan RLS diaktifkan pada tabel yang dibuat dalam migrasi 001, 002, 004, dan 005. Kebijakan publik hanya membaca konten yang ditujukan untuk publik pada event/explores; tabel organisasi/UKB/program dapat dibaca publik, sedangkan operasi tulis memerlukan fungsi staf. Pengaturan situs menggunakan pemeriksaan admin penuh. `service_role` tidak ditemukan pada file sumber backend yang diperiksa; `.env.example` hanya memuat URL Supabase dan anon/publishable key placeholder.

**Batas audit:** kebijakan SQL belum dieksekusi terhadap project Supabase/Postgres aktual pada sesi ini. Karena itu, audit ini bukan bukti runtime bahwa RLS telah terpasang benar di project produksi.

### 4.4 Edge Function ImageKit

`handler.ts` menyediakan aksi `sign` dan `delete`. Signing memakai HMAC-SHA1 atas token dan expiry; default masa berlaku 300 detik. Private key tetap di secret fungsi dan tidak dikirim ke browser. Aksi delete memvalidasi pola `fileId` dan mensyaratkan file tercatat di `media_assets`. Titik masuk `index.ts` memvalidasi staf melalui RPC `is_himatika_admin()` menggunakan Authorization pemanggil.

Catatan:
- `allowedOrigin` default adalah `*`; JWT dan validasi staf tetap diterapkan, tetapi origin produksi sebaiknya dibatasi melalui secret/config `ALLOWED_ORIGIN` sesuai domain situs.
- Upload langsung ke ImageKit dan pencatatan media memerlukan pengujian integrasi nyata setelah akun ImageKit/Supabase tersedia.
- Deploy Edge Function dan konfigurasi secret memang menjadi tanggung jawab pemilik proyek sesuai CLAUDE.

### 4.5 Temuan backend yang perlu diperhatikan

1. `selectMembers({ period })` memakai filter database `eq('period', period)`. Sementara aturan `buildProfile` menyatakan item tanpa periode berlaku untuk semua periode. Jika pemanggil menggunakan `selectMembers({ period: kabinetAktif })`, data dengan `period = ''` tidak ikut terambil. Perlu diputuskan perbaikan query (mis. filter periode aktif atau null/kosong) saat implementasi Profil.
2. `fetchSiteContent()` memakai `Promise.all`; kegagalan satu query membuat seluruh situs memakai fallback. Ini aman sebagai fallback global, tetapi satu domain bermasalah dapat menurunkan seluruh konten lain ke fallback. Pertahankan perilaku sesuai keputusan produk atau pertimbangkan fallback per-domain setelah disetujui dan diuji.
3. `fetchDashboardStats()` menghitung data dari query tabel dan mengandalkan RLS. Perlu uji nyata dengan role admin dan editor untuk memastikan semua statistik terbaca sesuai kebijakan.
4. Fungsi Edge menggunakan wildcard CORS sebagai default. Konfigurasi origin produksi perlu eksplisit.
5. Backend archive tidak menyertakan `package.json`; dependensi backend perlu digabung ke package manifest frontend sesuai stack resmi, bukan membuat aplikasi kedua.

## 5. Kesesuaian terhadap PRD

| Area PRD | Status berdasarkan dua repositori | Kesenjangan utama |
|---|---|---|
| P-01 Navigasi | Belum sesuai | Anchor lama, belum route multi-halaman/drawer final. |
| P-02 Hero dinamis | Belum terintegrasi | Hero hardcoded, API settings tersedia. |
| P-03 Banner info | Belum terintegrasi | Field tersedia pada model settings/fallback, UI belum ada. |
| P-04 Statistik | Belum siap | Migrasi 006 dan keputusan angka statistik masih terbuka. |
| P-05–P-08 Acara dan modal | Parsial | UI acara/modal statis; API dan helper event tersedia. |
| P-09–P-10 Profil dan empty state | Belum | Backend struktur profil tersedia; halaman belum dibuat. |
| P-11/P-18 Eksplorasi + UKB | Parsial | Konten eksplorasi statis; filter API tersedia; UI UKB belum ada. |
| P-12/P-13 Kontak | Parsial | Form/peta/sosial statis; belum settings-driven dan validasi spam sesuai PRD. |
| P-14 Fallback | Belum terintegrasi | Fallback backend tersedia, frontend belum memanggilnya. |
| P-15 SEO | Belum | Metadata per route belum tersedia. |
| P-16/P-17 Detail event dan volunteer | Belum | API sudah menyediakan data, UI belum tersedia. |
| P-19/P-20 Navbar tactile dan history | Belum | Belum ada rute detail dan pola back/scroll restoration. |
| P-21–P-26 Profil, DPH, bidang, pengurus, program | Belum | API sudah memiliki model/fungsi, halaman belum tersedia. |
| A-01/A-02 Login dan route guard | Parsial | Auth API tersedia; halaman login, route guard, dan layout admin belum ada. |
| A-03–A-09 CRUD, settings, upload, konfirmasi | Parsial | Sebagian besar API CRUD tersedia; seluruh form dan UI admin belum ada. |
| A-10 Dashboard | Parsial | Fungsi statistik tersedia; dashboard UI belum ada. |
| A-11 Admin responsive | Belum | Belum ada tampilan admin. |
| A-12 Pendaftaran independen | Backend tersedia | UI form admin dan tombol publik belum ada. |
| A-13/A-14 Pengurus dan proker | Backend tersedia | UI CRUD belum ada. |
| A-15 Pengaturan Profil | Parsial | Settings API tersedia; form admin belum ada. |

## 6. Daftar Fitur

### Sudah tersedia dalam frontend awal

- Hero dengan animasi dan parallax.
- Navbar dengan menu desktop/mobile berbasis anchor.
- Profil ringkas kabinet dan visi-misi statis.
- Daftar eksplorasi statis.
- Daftar acara statis dan modal ringkasan.
- Form kontak Web3Forms, kontak sosial, dan peta embed.
- Footer.

### Sudah tersedia dalam backend, belum terhubung ke UI

- Supabase client dengan mode tidak terkonfigurasi.
- Login/logout, sesi, dan pembacaan role admin/editor.
- API publik dan admin untuk event, explore, UKB, organisasi, program, settings, dashboard.
- Fallback untuk seluruh domain konten.
- Helper tanggal WIB, event grouping, eligibility registration/volunteer.
- Helper filter kategori dan pencarian eksplorasi.
- Helper penyusunan profil dan urutan jabatan.
- Upload dan penghapusan media melalui Edge Function ImageKit.
- Migrasi SQL 001–005 dan skrip opsional restore gambar acara.

### Belum tersedia sebagai fitur siap pakai

- Public multi-page routing dan halaman sesuai rute PRD.
- Detail acara penuh dan pemulihan scroll browser back.
- UI filter/search/load more eksplorasi dan detail UKB.
- Profil dinamis DPH/sembilan bidang/detail bidang/program kerja.
- Login admin, route guard, dashboard, dan seluruh halaman CRUD.
- UI pengaturan situs dan pengaturan profil.
- UI upload gambar dan preview berbasis ImageKit.
- Metadata SEO per route, QA aksesibilitas/performa, dan konfigurasi rewrite SPA Vercel.

## 7. Potensi Bug, Risiko, dan Isu Teknis

| Prioritas | Temuan | Dampak | Rekomendasi |
|---|---|---|---|
| Tinggi | Frontend belum memiliki `.gitignore` rule untuk `.env`/`.env.*` | Risiko file konfigurasi lokal ter-commit | Tambahkan aturan sesuai CLAUDE pada langkah integrasi pertama. |
| Tinggi | UI belum menggunakan API gateway | Perubahan konten tetap memerlukan edit kode; backend tidak memberi manfaat ke public site | Migrasikan konsumsi data per tahap melalui `himatikaApi.js`. |
| Tinggi | Endpoint/asset ImageKit lama tertanam pada frontend | Bertentangan dengan keputusan akun baru dan risiko aset lama tidak tersedia | Hapus ketergantungan endpoint lama; gunakan URL database/fallback dan placeholder. |
| Tinggi | Tidak ada router atau proteksi rute admin | Rute dan panel admin PRD belum bisa diakses | Tambahkan `react-router-dom` dan route guard setelah persetujuan. |
| Tinggi | Belum ada UI admin | Admin belum dapat mengelola konten meski API tersedia | Implementasi sesuai urutan tahap 3a/3b. |
| Sedang | Modal tidak memulihkan overflow sebelumnya dan belum menangani Escape/focus trap | UX, aksesibilitas, dan posisi scroll tidak sesuai PRD | Perbaiki ketika modul acara dikerjakan. |
| Sedang | `selectMembers({ period })` tidak menyertakan data periode kosong | Anggota lintas periode dapat hilang jika query dibatasi periode aktif | Perbaiki query dan tambahkan tes logika. |
| Sedang | Tailwind CDN dan Tailwind Vite aktif bersamaan | Risiko CSS ganda/konflik versi | Konsolidasikan ke Tailwind v4 melalui Vite. |
| Sedang | `src/index.js` memblokir context menu dan shortcut keyboard | Mengganggu aksesibilitas dan perilaku browser tanpa memberi keamanan nyata | Hapus perilaku tersebut saat refactor entrypoint. |
| Sedang | Web3Forms key ditanam langsung di Contact | Konfigurasi tidak mengikuti CLAUDE dan sulit diganti per environment | Gunakan `VITE_WEB3FORMS_KEY`. |
| Sedang | `target="_blank"` tanpa `rel` pada beberapa link | Isu keamanan tab baru | Tambahkan `rel="noopener noreferrer"`. |
| Sedang | `index.html` menggunakan `lang="en"`, belum ada SEO per halaman | Semantik bahasa dan SEO kurang tepat | Atur bahasa Indonesia dan metadata per route. |
| Sedang | CORS Edge Function default `*` | Origin tidak dibatasi pada konfigurasi default | Set `ALLOWED_ORIGIN` untuk domain produksi. |
| Sedang | Fallback global bila satu query domain gagal | Satu gangguan domain menyebabkan semua data fallback | Evaluasi strategi per-domain; jangan ubah tanpa persetujuan. |
| Terbuka | Migrasi 006 belum tersedia | Statistik beranda dan koreksi teks belum dapat dipastikan selesai | Tuntaskan keputusan bagian 15 PRD sebelum migrasi 006. |

## 8. Kebutuhan Dependensi dan Konfigurasi

### Integrasi yang diperlukan

| Paket/konfigurasi | Status sekarang | Rekomendasi |
|---|---|---|
| `@supabase/supabase-js` | Belum ada di frontend utama; dipakai backend | Tambahkan ke frontend saat integrasi API. |
| `react-router-dom` | Belum ada | Tambahkan untuk seluruh rute publik/admin. |
| `tailwindcss` v4 + `@tailwindcss/vite` | Sudah ada | Pertahankan; petakan token di `@theme` sesuai CLAUDE. |
| `framer-motion` | Sudah ada | Pertahankan bila komponen yang memakai animasi tetap diperlukan; audit kebutuhan setelah desain baru. |
| `imagekitio-react`, `@imagekit/react` | Tercantum/dipakai pada frontend lama | Tidak dipakai pada kode baru; hapus setelah seluruh pemakaian lama diganti sesuai rencana. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Ada pada `.env.example` backend | Gunakan hanya anon/publishable key di frontend. |
| `VITE_WEB3FORMS_KEY` | Belum digunakan | Pindahkan konfigurasi form ke environment variable. |
| `.gitignore` | Ada, tetapi belum mengecualikan `.env*` | Tambahkan `.env`, `.env.*`, dan pengecualian `.env.example`. |
| ImageKit secrets | Tidak boleh di frontend | Atur `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_PUBLIC_KEY`, dan `ALLOWED_ORIGIN` pada Supabase Edge Function. |

Tidak disarankan menambah framework test baru atau SDK ImageKit frontend. Backend tidak perlu menjadi aplikasi terpisah; modulnya dipindahkan/diintegrasikan ke struktur proyek frontend utama setelah audit disetujui.

## 9. Rekomendasi Arsitektur Integrasi

Pertahankan `himatika-main` sebagai root aplikasi. Integrasikan struktur backend ke dalamnya dengan pembagian berikut:

```text
src/
  components/             # komponen public yang dipertahankan/diadaptasi
  pages/                  # halaman public sesuai rute PRD
  pages/admin/             # login, dashboard, CRUD
  layouts/                 # PublicLayout, AdminLayout
  routes/                  # AdminRoute / pelindung sesi
  lib/
    supabase.js             # client nullable, anon key saja
    auth.js                 # autentikasi dan role
    himatikaApi.js          # pintu tunggal data
    api/                    # modul domain dari backend tahap 1e
  data/
    fallback.js             # fallback backend
  index.css                # token design di @theme
supabase/
  migrations/               # migrasi 001–005 dipertahankan
  functions/imagekit/       # Edge Function dan tes dipertahankan
  optional/                 # SQL pemulihan aset opsional
```

Prinsip integrasi:

1. Semua komponen/halaman memanggil fungsi dari `src/lib/himatikaApi.js`, bukan Supabase langsung.
2. Mapper tetap menjadi satu-satunya lapisan konversi snake_case ke camelCase.
3. Fallback tetap berfungsi ketika `.env` kosong atau Supabase tidak tersedia.
4. RLS tetap menjadi sumber otorisasi; UI role hanya untuk pengalaman pengguna.
5. Jangan pernah memasukkan `service_role` atau ImageKit private key ke frontend.
6. Migrasi 001–005 tidak diedit. Perubahan skema berikutnya memakai migrasi baru.
7. Pertahankan Vite dan kompatibilitas Vercel; konfigurasi rewrite SPA dilakukan pada tahap QA/deployment.
8. Gunakan token `design.token.css` yang dipetakan ke Tailwind v4 `@theme`; jangan menambah warna, radius, atau shadow di luar pedoman.

## 10. Roadmap Pengembangan yang Direkomendasikan

Urutan mengikuti PRD/CLAUDE dan tidak mengerjakan tahap berikut sebelum persetujuan:

| Tahap | Ruang lingkup | Dependensi/gerbang persetujuan |
|---|---|---|
| 1 — Audit | Audit frontend/backend/dokumen, konflik, risiko, roadmap | **Laporan ini; menunggu persetujuan.** |
| 1f | Migrasi 006 untuk statistik beranda dan koreksi ejaan | Butuh keputusan angka statistik dan isi yang disimpan. Migrasi belum tersedia dalam arsip. |
| 2a | Integrasi API/fallback dasar, token `@theme`, Navbar, Footer, Beranda | Perlu persetujuan audit dan keputusan konten beranda yang terbuka. |
| 2b | Profil, detail bidang, Acara/modal/detail, Eksplorasi/filter/UKB, Kontak | Perlu keputusan nama bidang/UKB PS dan data resmi; konten kosong menggunakan empty state. |
| 3a | Routing final, login, AdminRoute, dashboard, CRUD event/explore | Memerlukan project Supabase dan akun admin yang disiapkan pemilik. |
| 3b | CRUD UKB, bidang/pengurus/program, pengaturan, upload media | Memerlukan ImageKit baru, Edge Function ter-deploy, secret dan role terkonfigurasi. |
| 4 | QA lint/build, browser/responsif, RLS/CRUD/fallback, Lighthouse, hosting Vercel, panduan admin | Memerlukan environment staging/prod dan akses uji yang disediakan pemilik. |

## 11. Keputusan Terbuka yang Perlu Dikonfirmasi

Mengacu pada bagian 15 PRD:

1. Angka statistik anggota aktif dan program unggulan; serta apakah angka tersebut perlu ditampilkan pada beranda.
2. Alamat sekretariat resmi: dokumen lama dan mockup mencantumkan alamat berbeda.
3. Sumber/keputusan untuk bagian “Jejak Prestasi & Kontribusi” dan lima program unggulan; apakah menggunakan acara unggulan, proker terlaksana, atau ditunda.
4. Nama lengkap UKB berkode `PS`.
5. Nama dan urutan sembilan bidang, termasuk logo, profil, dan tanggung jawab saat konten disiapkan.
6. Konfirmasi kabinet aktif `Ascensia` dan periode yang digunakan untuk filter profil.
7. Konfirmasi keputusan lain pada PRD bagian 15 yang akan memengaruhi konten atau struktur; usulan yang sudah ditetapkan dalam PRD (mis. label menu Acara dan grid 4×2) tidak perlu dibuka kembali kecuali ada revisi dari pemilik.

Keputusan gambar yang sudah tercatat: akun ImageKit lama dilepas, aset lama tidak dipindahkan otomatis, seed tidak membawa gambar, dan gambar baru diunggah ke akun ImageKit baru. Jangan menautkan kembali ke akun lama.

## 12. Hasil Pengujian dan Batasan Audit

### Pengujian yang berhasil

- **Edge Function unit test:** 16 tes lulus, 0 gagal, menggunakan perintah:
  `node --experimental-strip-types --test supabase/functions/imagekit/handler.test.mjs`
- Node runtime yang tersedia adalah **v22.16.0**. Perintah standar `node --test ...` gagal memuat `handler.ts` karena runtime ini belum mendukung pemuatan TypeScript tanpa opsi strip-types. Dengan opsi eksperimental, seluruh 16 tes lulus.

### Pengujian yang belum dapat dilakukan

- `npm run build` pada frontend.
- `npm run lint` pada frontend.
- Pengujian browser/console dan responsif pada 360px, 768px, dan ≥1240px.
- Pengujian modal, navigasi, form, aksesibilitas keyboard, dan screen reader.
- Pengujian integrasi Supabase, RLS, login role admin/editor, dan CRUD.
- Pengujian fallback dengan Supabase mati melalui browser.
- Pengujian upload/delete ImageKit dengan akun dan Edge Function aktif.
- Validasi migrasi SQL terhadap database Postgres/Supabase aktual.
- Lighthouse Performance/Accessibility dan deploy preview Vercel.

Alasan: audit ini dilakukan tanpa environment Supabase/ImageKit, dan dependensi frontend belum tersedia di lingkungan audit sehingga build/lint tidak dapat dijalankan. Tidak ada klaim bahwa seluruh kriteria penerimaan MVP sudah terpenuhi.

## 13. File yang Diubah dan Status

- Tidak ada file kode proyek yang diubah.
- Tidak ada migrasi yang dijalankan atau diubah.
- Tidak ada file proyek yang dihapus.
- Tidak ada deployment.
- Dokumen audit ini merupakan satu-satunya artefak hasil Tahap 1.

**Status Tahap 1:** audit statis dan laporan selesai; pengujian runtime frontend/database masih terbuka.  
**Gerbang berikutnya:** menunggu persetujuan pemilik sebelum implementasi Tahap 1f atau Tahap 2.
