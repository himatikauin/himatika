# HIMATIKA Integration Audit

**Tanggal:** 21 Desember 2026  
**Cakupan:** Tahap 0 — audit codebase lokal  
**Status:** PARTIALLY COMPLETED — audit statis selesai; remote dan alur end-to-end belum terverifikasi.

## Ringkasan

Codebase sudah memiliki React/Vite, Supabase client/API, autentikasi admin, CRUD konten, statistik beranda, Media Library dasar, Edge Function ImageKit, serta migration 001–008. Build lokal berhasil. Lint masih gagal dengan 10 error pada lima file. Belum ada bukti pengujian end-to-end ke Supabase/ImageKit, dan status remote yang dicantumkan dalam laporan pemilik belum terverifikasi.

Temuan yang paling menghambat tahap berikutnya:

1. Dua file migration memakai versi `007`.
2. Seed placeholder bidang dapat mencegah seed departemen berkode pada migration 008.
3. Media Library belum menyediakan pencarian atau pemilih media untuk form konten; penghapusan dari pustaka belum mengecek pemakaian URL di konten lain.
4. Skema `media_assets` belum menyimpan nama file asli, MIME type, ukuran, atau metadata tambahan yang diminta prompt integrasi.
5. Nilai `ALLOWED_ORIGIN` yang dilaporkan berakhiran `/`, sedangkan handler mengirimkannya langsung sebagai header CORS. Origin browser tidak berakhiran `/`.

## Struktur dan modul

| Area | Isi aktual | Status audit |
|---|---|---|
| Frontend | `src/App.jsx`, `src/main.jsx`, komponen publik, `src/data/*` | Beranda satu halaman dan route Admin tersedia. Route publik PRD seperti `/profil`, `/acara/:slug`, dan detail UKB belum ditemukan sebagai halaman terpisah. |
| Admin | `src/admin/AdminApp.jsx` | Login, dashboard, CRUD acara/eksplorasi/UKB/profil/pengaturan, dan pustaka media tersedia secara lokal. |
| Data/API | `src/lib/himatikaApi.js`, `src/lib/api/*`, `src/data/fallback.js` | API dipisah per domain; `fetchSiteContent()` menggunakan fallback ketika Supabase tidak tersedia. Statistik beranda disusun dari `settings` dan dipakai oleh `App.jsx`. |
| Auth | `src/lib/auth.js`, Admin `Guard` | Login password dan role dari RPC; UI gate admin/editor. Otorisasi database tetap bergantung pada RPC, grants, dan RLS remote. |
| ImageKit | `src/lib/api/shared.js`, `src/lib/imagekit.js`, `supabase/functions/imagekit/*` | Signed direct upload, validasi ekstensi MIME dan ukuran di browser, daftar media, preview, dan delete ada. Belum diuji end-to-end. |
| Database | `supabase/migrations/001–008` | Skema, RLS, seed, dan metadata media ada secara lokal. Migration tidak dijalankan dalam audit ini. |
| Aset | `migration-assets/assets/`, `migration-assets/ASSETS_TREE.md`, `docs/IMAGEKIT_*`, `scripts/verify-imagekit-assets.mjs` | Struktur lokal kanonik mengikuti pohon 73 file. Sebagian besar aset lama di `src/assets/` berstatus dihapus pada Git; folder `public/` yang teramati hanya berisi ikon. |

## Fitur yang sudah tersedia di source

- Login admin Supabase Auth dan pemeriksaan role melalui RPC.
- CRUD untuk acara, eksplorasi, UKB, bidang, anggota, program, dan pengaturan situs.
- Statistik otomatis tahun berdiri dan statistik manual dari `site_settings.stats`; komponen dirender lewat `Profile`.
- Upload langsung bertanda tangan ke ImageKit melalui Edge Function, lalu pencatatan URL dan `file_id` pada `media_assets`.
- Daftar media, filter folder, preview, dan aksi hapus dengan konfirmasi.
- Fallback konten lokal saat Supabase tidak tersedia.

## Gap integrasi dan risiko

### Database dan migration

- `007_himatika_department_photo.sql` dan `007_himatika_placeholder_content.sql` berbagi versi migration `007`. Riwayat remote tidak berhasil diperiksa karena pemanggilan MCP gagal saat penyegaran OAuth. Karena itu tidak diketahui apakah salah satunya sudah diterapkan; jangan rename migration sebelum riwayat remote diverifikasi.
- Placeholder memasukkan sembilan baris dengan `kind = 'bidang'`. Migration 008 hanya memasukkan seed berkode jika belum ada bidang sama sekali. Jika placeholder dijalankan lebih dahulu, departemen berkode, logo, dan foto grup dari 008 tidak akan dibuat.
- Migration 008 mengisi URL aset dan beberapa konten yang masih kosong. URL hanya aman dimasukkan jika objek pada ImageKit baru benar-benar ada dan path cocok. Dokumen lokal bukan bukti bahwa URL remote dapat diakses.
- `media_assets` saat ini menyimpan `file_id`, `url`, `file_path`, `folder`, `created_by`, dan `created_at`; metadata nama berkas asli, MIME, ukuran, serta metadata tambahan belum ada.
- Migration 008 juga mengulang seed statistik yang terdapat di migration placeholder 007. Seed harus dikonsolidasikan agar aturan pengisian data jelas.

### ImageKit dan Media Library

- Handler menggunakan `ALLOWED_ORIGIN` apa adanya. Nilai yang dilaporkan dalam lampiran adalah `https://himatika-uinsgd.vercel.app/`; browser mengirim `https://himatika-uinsgd.vercel.app` tanpa slash. Ketidakcocokan dapat memblokir request melalui CORS. Nilai remote tidak diverifikasi.
- Pustaka media belum memiliki pencarian atau pemilih media. Form gambar menerima URL teks; admin masih perlu menyalin URL secara manual.
- Aksi delete pada pustaka memanggil Edge Function berdasarkan `file_id`, tetapi source tidak memeriksa apakah URL tersebut masih dirujuk oleh baris konten aktif. Ini berisiko menghasilkan gambar rusak di website.
- Jika upload ImageKit berhasil tetapi insert metadata gagal, source menampilkan error namun belum menyediakan retry/rekonsiliasi otomatis; komentar kode mengakui file dapat tertinggal tanpa catatan.
- Laporan pemilik menyatakan Private Key pernah dibagikan. Perlakukan key tersebut sebagai berpotensi terekspos dan rotasi melalui prosedur pemilik; nilai secret tidak diperiksa atau dicetak.
- Lampiran melaporkan deployment Edge Function dan pemasangan secrets, namun audit ini tidak memverifikasi status tersebut terhadap Supabase remote. Lampiran juga menyebut upload, persistensi metadata, dan tampilan belum diuji.

### Frontend dan media

- Sebagian aset `src/assets/` tercatat terhapus, sedangkan data event lama masih membentuk beberapa path lokal `/assets/event/...`. Fallback baru memakai URL ImageKit, tetapi referensi lokal tetap perlu diuji agar transisi fallback tidak menghasilkan gambar hilang.
- API Media Library tersedia, tetapi komponen picker belum terhubung ke Hero, event, eksplorasi, bidang, anggota, dan program.
- Penggunaan `imagekitio-react` masih ada pada komponen lama. Aturan proyek menyarankan `<img>` dan URL ImageKit langsung untuk kode baru; paket belum dihapus karena masih digunakan source.
- Rute publik dalam PRD belum tercermin sebagai route terpisah di `App.jsx`; saat ini route hanya membedakan `/admin...` dan beranda publik.

### Klarifikasi struktur aset — pemeriksaan lokal 21 Desember 2026

- `migration-assets/ASSETS_TREE.md` mendeskripsikan struktur kanonik: `bidang` 19, `brand` 9, `event` 42, dan `other` 3 file.
- Scan read-only `migration-assets/assets/` menemukan **73 file**, **156,690,918 bytes**, terdiri dari **20 PNG** dan **53 WebP**. Jumlah per kategori cocok dengan pohon tersebut.
- Manifest CSV berisi 73 baris tanpa duplikasi path. Namun manifest itu **belum cocok dengan direktori aset kanonik saat ini**: tidak ada path identik dan tidak ada satu pun baris yang cocok sekaligus pada ukuran dan SHA-256. Contoh nama berbeda antara manifest lama dan pohon kanonik: `bidang/logo/kp.png` vs `bidang/logo/logo_kp.png`; `event/gamma/(1).webp` vs `event/gamma/1.webp`. Pemeriksaan ini tidak menganggap file sama berdasarkan kemiripan nama.
- Riwayat dokumen menyebut inventaris lama 71 file, 148,908,212 bytes, 19 PNG, dan 52 WebP; dua aset yang kemudian dicatat ialah `mainHero.webp` (2,861,080 bytes) dan `kabinetEsca_jpg.png` (4,921,626 bytes). Jumlah dan ukuran tersebut secara aritmetis menghasilkan 73 file, 156,690,918 bytes, 20 PNG, dan 53 WebP. Ini merekonsiliasi **angka inventaris**, tetapi tidak membuktikan bahwa isi file manifest lama identik dengan isi aset kanonik sekarang.
- Referensi source/fallback dan migration 008 memakai pola path kanonik `/assets/bidang/...`, `/assets/brand/...`, `/assets/event/...`, dan `/assets/other/...`. `ASSETS_TREE.md` tidak menyediakan aset khusus UKB; sesuai klarifikasi pemilik, ini dianggap cakupan yang belum ada, bukan file hilang.
- Skrip pemeriksa melakukan HEAD read-only ke 73 URL akun ImageKit target. Hasil aktual: **0/73 terverifikasi; seluruh 73 gagal dengan `EACCES: fetch failed`** akibat pembatasan jaringan lingkungan. Ini bukan hasil 404 dan tidak membuktikan aset hilang atau tersedia. ImageKit availability masih NOT VERIFIED.
- Dengan demikian, daftar 73 path lokal cocok dengan pohon struktur, tetapi pemetaan checksum manifest lama ke aset lokal kanonik dan ketersediaan remote belum terverifikasi. Jangan bulk-upload, overwrite, hapus, atau menganggap file sama sampai sumber manifest dan objek remote dapat dibandingkan dengan bukti.

## Dependency dan environment

- `package.json` memuat React, Vite, Tailwind v4, Supabase JS, `imagekitio-react`, dan Supabase CLI sebagai dev dependency.
- `.env.example` hanya berisi URL/kunci publishable Supabase; `.gitignore` saat ini mengabaikan `.env` dan `.env.*` kecuali `.env.example`.
- `.env` tidak dibaca dalam audit. Pastikan hanya nilai browser-safe berada di environment Vite; jangan memasukkan service-role atau ImageKit private key.
- Node lokal: `v26.15.0`; npm lokal: `11.21.3`.

## Hasil pemeriksaan lokal

| Pemeriksaan | Hasil aktual |
|---|---|
| `npm.cmd run build` | Lulus; Vite memproses 514 modul. Ada peringatan bundle JavaScript sekitar 695 kB sebelum gzip (batas rekomendasi 500 kB). |
| `npm.cmd run lint` | Gagal: 10 error, 0 warning. `EventSection.jsx` (2), `Profile.jsx` (2), `icons.jsx` (5), `index.js` (1). |
| Unit test | Belum dijalankan pada tahap audit ini. Berkas test tersedia di `src/components/Stats.test.mjs`, `src/lib/api/stats.test.mjs`, `src/lib/api/organization.test.mjs`, `src/lib/imagekit.test.mjs`, `supabase/functions/imagekit/handler.test.mjs`, dan `scripts/verify-imagekit-assets.test.mjs`. |
| Supabase remote | Tidak diverifikasi. MCP `get_project_url` gagal karena OAuth token refresh gagal. Tidak ada SQL yang dijalankan. |
| ImageKit URL availability | Tidak terverifikasi: 73 HEAD request gagal `EACCES` di lingkungan ini; tidak ada klaim 404 atau upload. |

## File yang mungkin perlu diubah pada tahap berikutnya

Daftar ini adalah rencana awal, bukan izin untuk mengubahnya. Perubahan migration harus mengikuti hasil verifikasi read-only riwayat remote.

1. `supabase/migrations/*` — menyelesaikan versi 007, konsolidasi seed, dan metadata media; hanya setelah riwayat remote diketahui.
2. `supabase/functions/imagekit/handler.ts` atau konfigurasi operator — validasi/normalkan origin dan proteksi delete bila referensi aktif terdeteksi; secret production tetap dikelola pemilik.
3. `src/lib/api/shared.js`, `src/admin/AdminApp.jsx`, komponen/form domain — picker, pencarian, retry metadata, dan perlindungan delete.
4. `src/lib/api/*` dan `src/data/fallback.js` — menyesuaikan schema hanya bila disetujui dan diperlukan.
5. File lint yang dilaporkan — perbaikan terfokus agar lint bersih tanpa menonaktifkan aturan.
6. Dokumen tahap integrasi yang diminta prompt — dibuat per tahap, setelah rencana tahap disetujui.

## Batas audit

Tidak ada source, migration, database, secret, deployment, atau Git history yang diubah. Build menulis artefak lokal ke `dist/`; tidak ada artefak itu yang dimaksudkan sebagai perubahan source. Status Git sudah memuat banyak perubahan lokal dan staged sebelum audit; perubahan tersebut dipertahankan.

## Rekomendasi urutan kerja

1. Verifikasi migration history remote secara read-only saat koneksi MCP tersedia; jangan mengubah nama `007` sebelum itu.
2. Susun rencana migration final, pilih satu strategi seed bidang, dan verifikasi semua URL ImageKit.
3. Audit keamanan Edge Function, CORS, akses delete, dan prosedur rotasi key.
4. Setelah persetujuan rencana, implementasikan picker dan perlindungan penggunaan aset; lalu tes lokal.
5. Jalankan suite test, lint, build, pemeriksaan SQL lokal/terisolasi bila tool tersedia, dan dokumentasikan yang tidak dapat diuji.
6. Siapkan panduan production review tanpa menjalankan deployment atau migration production.
