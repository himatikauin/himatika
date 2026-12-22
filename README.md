# Website HIMATIKA

Website HIMATIKA UIN Sunan Gunung Djati Bandung. Frontend menggunakan React + Vite, Supabase untuk Auth dan database, serta ImageKit untuk media. Admin Dashboard tersedia di `/admin`.

## Mulai lokal

1. Gunakan Node.js versi 22.18 atau lebih baru.
2. Instal dependency: `npm ci`.
3. Salin `.env.example` menjadi `.env`, lalu isi URL project HIMATIKA dan publishable/anon key dari pemilik proyek.
4. Jalankan `npm run dev`, lalu buka URL localhost yang ditampilkan Vite.
5. Masuk ke Admin melalui `/admin/login` dengan akun yang sudah didaftarkan dan diberi role pada Supabase Auth/admin_users.

Jangan commit `.env`. `VITE_*` masuk ke bundle browser, jadi hanya boleh berisi nilai publik. ImageKit private key dan Supabase service-role key tidak boleh berada di frontend.

## Environment

- `.env`: konfigurasi lokal aktif; diabaikan Git.
- `.env.example`: template konfigurasi utama; salin menjadi `.env` dan isi placeholder.
- `.env.staging.example`: template opsional untuk project non-produksi; bukan konfigurasi wajib. Mode `npm run dev:staging` menolak project ref produksi HIMATIKA.

Variabel frontend utama: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan opsional `VITE_IMAGEKIT_URL_ENDPOINT`. Edge Function menggunakan secrets server-side yang didokumentasikan di [supabase/README.md](supabase/README.md).

## Pemeriksaan

```sh
npm run lint
node --test src/admin/MediaPicker.test.mjs src/lib/api/mediaReferences.test.mjs src/lib/api/mediaPersistence.test.mjs src/components/Stats.test.mjs src/lib/api/stats.test.mjs src/lib/api/organization.test.mjs src/lib/imagekit.test.mjs supabase/functions/imagekit/handler.test.mjs scripts/verify-imagekit-assets.test.mjs
npm run build
```

Saat development, `/__local-diagnostics` menyediakan pemeriksaan SELECT-only pada tabel utama. Halaman hanya aktif pada Vite development di localhost dan tidak ditampilkan pada build produksi.

## Fitur

- Halaman publik organisasi, profil, acara, eksplorasi, dan UKB.
- Dashboard admin untuk pengaturan, event, explore, profil, bidang, pengurus, program kerja, UKB, dan media.
- Media Picker dan signed upload melalui Supabase Edge Function; metadata media disimpan di Supabase.
- Data fallback untuk pengalaman publik ketika Supabase tidak tersedia.

Panduan operasional dan serah-terima pengurus ada di [docs/PANDUAN_PENGURUSAN_HIMATIKA.md](docs/PANDUAN_PENGURUSAN_HIMATIKA.md).

## Database dan deployment

Database HIMATIKA sudah memiliki migration 001–008 yang diterapkan manual oleh pemilik proyek. Jangan menjalankan ulang migration atau `supabase db push` sebagai langkah setup rutin. Perubahan database, secrets, dan deployment harus ditinjau serta disetujui pemilik proyek. HIMATIKA dan Waroeng HIMATIKA adalah proyek Supabase terpisah.
