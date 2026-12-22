# Supabase setup — HIMATIKA Website

1. Buat project Supabase (disarankan project terpisah dari `waroeng`).
2. Buka **SQL Editor**, jalankan **berurutan**:
   1. `migrations/001_himatika_schema.sql`
   2. `migrations/002_himatika_profile_ukb.sql`
   3. `migrations/003_himatika_event_detail.sql`
   4. `migrations/004_himatika_profile_structure.sql`
   5. `migrations/005_himatika_media_assets.sql`
   6. `migrations/006_himatika_home_stats.sql`
   7. `migrations/007_himatika_department_photo.sql`
   8. `migrations/008_himatika_initial_content.sql`

   Semuanya aman dijalankan ulang. Seed hanya mengisi tabel yang masih kosong.
   Migrasi 006 hanya mengubah skema (kolom `stats`); tidak ada data yang diubah.

   Migrasi 007 hanya mengubah skema (kolom `departments.photo_url` untuk foto grup bidang).

   Migrasi 008 mengisi **data awal**: gambar bawaan dari ImageKit (hero, logo, sampul dan galeri lima acara, thumbnail eksplorasi,
   logo dan foto grup sembilan bidang) serta **nilai sementara** (statistik 50+ anggota aktif dan 5 program unggulan; bidang bernama
   "[Sementara] Bidang KP" sampai "PS"). Hanya mengisi yang masih kosong dan tidak menimpa isian admin. Jalankan sekali, **setelah** file
   ImageKit diunggah sesuai `docs/IMAGEKIT_ASSETS.md` (periksa dengan `node scripts/verify-imagekit-assets.mjs`).
   Ganti semuanya lewat panel admin; daftar nilai sementara ada di PRD bagian 15 ("Data sementara").
   Anggota, program kerja, sejarah, dan profil jurusan sengaja tidak diisi.

   Ejaan "Sekadar" sudah benar sejak seed 001. **Opsional:** `optional/fix_spelling_sekadar.sql` hanya diperlukan bila basis data
   Anda sempat menjalankan 001 versi lama (yang masih menulis "Sekedar"). Skrip ini mengubah isi data, jadi dijalankan manual
   setelah ditinjau (pratinjau ada di komentar skrip).
3. **Authentication → Users**: buat user (email + password) untuk tiap pengelola. Jangan buat fitur sign-up publik.
4. Daftarkan user sebagai staf. Ganti UUID dengan milik user itu:

   ```sql
   -- admin: semua konten + pengaturan situs
   insert into public.admin_users (user_id, role) values ('UUID_ADMIN', 'admin');

   -- editor: konten saja (tanpa pengaturan situs)
   insert into public.admin_users (user_id, role) values ('UUID_EDITOR', 'editor');
   ```

   Mengubah peran / mencabut akses (lewat SQL Editor):

   ```sql
   update public.admin_users set role = 'editor' where user_id = 'UUID';
   delete from public.admin_users where user_id = 'UUID';
   ```

5. Salin `.env.example` menjadi `.env`, isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`
   (Project Settings → API). Jangan pernah memakai `service_role` di frontend.
6. Restart `npm run dev`.

> Bila `admin_users` berbagi dengan layanan lain, migration 002 memberi baris existing role `editor` untuk mencegah eskalasi. Verifikasi pemilik akun dan promosikan secara eksplisit hanya akun HIMATIKA yang memang berwenang sebagai `admin`.

## Hak akses per peran
| | admin | editor | publik |
|---|:-:|:-:|:-:|
| Events, Explore, UKB, Bidang, Pengurus | kelola | kelola | baca* |
| Upload gambar | ya | ya | – |
| Pengaturan situs (`site_settings`) | ubah | hanya baca | baca |

\* Publik hanya melihat event `active` dan explore `published`.

## Model data
| Tabel | Isi |
|---|---|
| `site_settings` | Satu baris (`id = 1`): hero, sejarah, visi-misi, profil jurusan, logo, favicon, bagan, kontak, `socials` (JSON), banner info. `stats` (JSON): statistik beranda yang diisi admin, format `[{ "value": "50+", "label": "Anggota aktif" }]`, maks. 6. Tahun perjalanan tidak disimpan, dihitung dari tanggal berdiri; beranda menampilkannya lebih dulu, lalu statistik dari admin. Bentuk setiap item (value 1–12 karakter, label 1–40) dijaga oleh constraint di database. |
| `events` | Satu baris per acara. `slug` terisi otomatis dari judul (dipakai di `/acara/:slug`). Detail: `theme` (subjudul), `objectives`, `event_time`, `participants`, `highlights`, `contact`. Pendaftaran peserta (`registration_*`) dan volunteer/panitia (`volunteer_*`) bersifat opsional. `status`: `active` tampil / `archived` disembunyikan. Tampil sebagai **mendatang** bila `event_date >= hari ini (WIB)`, selain itu masuk **dokumentasi**. Event tanpa tanggal selalu masuk dokumentasi. Pendaftaran: `registration_url` + `registration_open`. |
| `explores` | Konten Eksplorasi (podcast, video, artikel eksternal). Kolom `tag` menjadi kategori filter. `status`: `published` / `draft`. |
| `ukb` | PO, PPM, PI, PS (kode unik). Deskripsi, sampul, dan galeri dokumentasi. |
| `departments` | DPH (`kind = 'dph'`, hanya satu, sudah di-seed) dan bidang (`kind = 'bidang'`): `slug` otomatis, logo, deskripsi, tanggung jawab (poin). Nama sembilan bidang diisi lewat admin. |
| `org_members` | Pengurus: jabatan (teks bebas, saran: Kepala/Sekretaris/Bendahara Bidang, Staff Ahli), bidang, periode, foto. Menghapus bidang tidak menghapus pengurus. |
| `programs` | Program kerja per bidang: deskripsi, periode, status (`planned`/`ongoing`/`done`), ketercapaian, dokumentasi, tautan ke acara. Menghapus bidang ikut menghapus programnya. |
| `media_assets` | Catatan file yang diunggah admin ke ImageKit (URL ↔ `fileId`) untuk menghapus file lama. Hanya staf yang dapat mengakses. |

Urutan tampil memakai `sort_order` ascending.

## Gambar (ImageKit)
Semua gambar disimpan di **ImageKit**; database hanya menyimpan URL-nya. Upload admin berjalan begini:
browser meminta izin berumur 5 menit ke Edge Function `imagekit` (hanya untuk staf yang login) →
browser mengunggah **langsung ke ImageKit** → URL + `fileId` dicatat di tabel `media_assets` agar file
lama bisa dihapus saat gambar diganti. Hanya PNG/JPG/WebP, maks 5 MB. Folder di ImageKit: `/uploads/<events|explores|site|ukb|members>`.
File yang tidak tercatat (aset lama, YouTube, situs berita) tidak pernah dihapus.

### Menyiapkan ImageKit (sekali)
1. Buat akun ImageKit baru. **Pakai email bersama himpunan** dan simpan kredensial di pengelola kata sandi yang diwariskan antar kabinet.
2. Dashboard ImageKit → *Developer options*: catat **Public key**, **Private key**, dan **URL endpoint**.
3. Pasang [Supabase CLI](https://supabase.com/docs/guides/cli), lalu dari root repo:
   ```bash
   supabase login
   supabase link --project-ref <REF_PROJECT_ANDA>
   supabase secrets set IMAGEKIT_PRIVATE_KEY=private_xxx IMAGEKIT_PUBLIC_KEY=public_xxx
   supabase functions deploy imagekit
   ```
   Private key **hanya** ada di secret ini. Jangan ditulis di `.env`, kode, atau chat.
4. Uji: login ke panel admin, unggah satu gambar. Bila gagal 401/403, pastikan akun ada di `admin_users`.
5. Uji fungsi tanpa deploy: `node --test supabase/functions/imagekit/handler.test.mjs` (Node ≥ 22.18).

### Gambar bawaan
Migrasi 008 mengisi gambar bawaan dari struktur folder di `docs/IMAGEKIT_ASSETS.md` (73 file di akun `sp33ajhm6`). Gambar lain, atau
yang ingin diganti, diunggah lewat panel admin (paling mudah). Sebelum menjalankan 008, pastikan semua file ada:

```bash
node scripts/verify-imagekit-assets.mjs
```

Bagian situs yang belum punya gambar menampilkan latar placeholder, bukan gambar rusak.

Frontend menampilkan gambar lewat endpoint di `src/lib/imagekit.js` (bawaan `https://ik.imagekit.io/sp33ajhm6`, dapat diganti dengan
`VITE_IMAGEKIT_URL_ENDPOINT`). Gambar yang dirujuk kode (hero, logo, galeri acara, thumbnail eksplorasi, logo dan foto bidang) harus ada di akun ini; daftar lengkapnya ada di `docs/IMAGEKIT_ASSETS.md`.

## Fallback
Jika `.env` kosong atau Supabase tidak terjangkau, situs publik memakai `src/data/fallback.js`.
Panel admin tidak berfungsi tanpa Supabase.

## Dependensi baru
```bash
npm install @supabase/supabase-js react-router-dom
```
