# Panduan Website HIMATIKA untuk Pengurus

Panduan serah-terima untuk pengurus dan pengelola website. Simpan akses akun secara pribadi melalui kanal resmi organisasi; jangan menaruh password atau key di dokumen ini maupun GitHub.

## 1. Menjalankan website lokal

1. Pasang Node.js 22.18+.
2. Clone repository HIMATIKA dan jalankan `npm ci`.
3. Salin `.env.example` menjadi `.env`.
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` memakai nilai publik project HIMATIKA yang diberikan pemilik proyek. Jangan memakai nilai project Waroeng.
5. Jalankan `npm run dev`.

`.env` tidak boleh di-commit. Nilai berawalan `VITE_` dapat dilihat pengguna website. Jangan masukkan private key ImageKit, service-role key Supabase, password, atau access token ke sana.

## 2. Masuk dan mengelola konten

Buka `/admin/login`, masuk memakai akun pengurus yang sudah dibuat dan diberi role. Dashboard memiliki menu Ringkasan, Media, Acara, Eksplorasi, UKB, Profil, dan Pengaturan.

- Admin penuh dapat mengelola seluruh konten dan pengaturan situs.
- Editor dapat mengelola konten sesuai RLS; pengaturan situs dibatasi untuk admin penuh.
- Jika akses ditolak, jangan mengubah role atau policy sendiri. Hubungi pemilik proyek/pengelola Supabase.
- Keluar menggunakan tombol Keluar di navigasi admin.

Isi konten dengan data yang sudah dikonfirmasi organisasi. Periksa ejaan, tanggal, tautan, status tayang, urutan, dan preview sebelum menyimpan.

## 3. Media Library

Gunakan Media Library atau tombol pilih gambar di form. Pilih folder yang sesuai, cari berdasarkan nama/path/URL, buka preview, lalu pilih aset. Galeri menerima beberapa URL, satu per baris.

Upload memakai signed upload dari Edge Function. Pilih kategori dan file gambar yang benar; file maksimal 5 MB dan format PNG/JPG/WebP. Jangan mengunggah ulang aset yang sudah tersedia tanpa memeriksa daftar media terlebih dahulu. Jangan menghapus media yang digunakan konten; aplikasi menahan penghapusan saat referensi terdeteksi atau pemeriksaannya gagal.

Jika upload file berhasil tetapi metadata gagal dicatat, jangan unggah ulang file. Gunakan tindakan pencatatan metadata yang tersedia atau hubungi pengelola teknis.

## 4. Konten dan fallback

Website publik memakai data Supabase saat tersedia. Jika koneksi Supabase tidak tersedia, beberapa bagian publik menggunakan fallback lokal; perubahan admin tetap memerlukan Supabase. UKB boleh tanpa gambar khusus dan akan memakai keadaan kosong, bukan gambar bidang lain.

Saat development lokal, `/__local-diagnostics` menjalankan pemeriksaan baca saja. Jangan gunakan halaman itu untuk menguji perubahan data.

## 5. Pengelolaan teknis dan keamanan

- Project Supabase HIMATIKA: ref `mzbzjsgxldduyhpnxxii`.
- Akun ImageKit resmi: ID `sp33ajhm6`.
- HIMATIKA dan Waroeng HIMATIKA terpisah; jangan menggunakan konfigurasi silang.
- Migration 001–008 telah diterapkan manual pada database HIMATIKA. Jangan menjalankan ulang, menjalankan `supabase db push`, atau mengubah migration history.
- Private key ImageKit hanya disimpan sebagai secret Edge Function. Jangan menyalinnya ke `.env`, frontend, README, issue, atau GitHub.
- Jangan mengubah role, database, RLS, RPC, secrets, atau deployment tanpa persetujuan pemilik proyek.
- Backup database dan aset harus dikelola pemilik proyek sebelum perubahan infrastruktur.

## 6. Sebelum mengubah website

```sh
npm ci
npm run lint
node --test src/admin/MediaPicker.test.mjs src/lib/api/mediaReferences.test.mjs src/lib/api/mediaPersistence.test.mjs src/components/Stats.test.mjs src/lib/api/stats.test.mjs src/lib/api/organization.test.mjs src/lib/imagekit.test.mjs supabase/functions/imagekit/handler.test.mjs scripts/verify-imagekit-assets.test.mjs
npm run build
```

Uji tampilan dan navigasi di desktop serta mobile. Jangan melakukan smoke test tulis pada produksi tanpa persetujuan eksplisit, data TEST yang terisolasi, dan rencana pembersihan yang disetujui.

## 7. Serah-terima pergantian kepengurusan

1. Pemilik proyek menonaktifkan akses pengurus yang sudah tidak bertugas dan memberi akses kepada pengurus baru melalui proses Auth resmi.
2. Jangan bertukar password melalui repository atau dokumen bersama.
3. Perbarui konten profil, periode kepengurusan, bidang, pengurus, program kerja, UKB, event, kontak, dan media melalui Admin Dashboard.
4. Verifikasi tautan dan gambar publik setelah perubahan.
5. Serahkan repository, instruksi lokal, dan kontak pemilik project kepada penanggung jawab berikutnya; jangan menyerahkan secret di Git.
