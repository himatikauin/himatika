# Diagnosis Upload ImageKit HIMATIKA

Tanggal pemeriksaan: 21 Desember 2026

## Ringkasan hasil

Penyebab yang terbukti adalah CORS produksi. Browser lokal berjalan di `http://127.0.0.1:5173`, tetapi preflight Edge Function mengembalikan `Access-Control-Allow-Origin: https://himatika-uinsgd.vercel.app/`. Nilai itu tidak cocok dengan origin request browser; origin CORS juga tidak memakai trailing slash. Preflight tetap berstatus 204, tetapi browser menolak response dan tidak mengirim POST.

## Jalur upload aktual

1. Media Library/Media Picker menyimpan `File` terpilih pada state.
2. `uploadImage()` memvalidasi MIME PNG/JPEG/WebP, ukuran maksimal 5 MB, dan folder upload.
3. Frontend menjalankan `supabase.functions.invoke('imagekit', { body: { action: 'sign' } })`.
4. Function seharusnya memeriksa staf dan mengembalikan token, waktu kedaluwarsa, signature, public key, dan URL upload.
5. Browser mengirim bytes langsung ke `https://upload.imagekit.io/api/v1/files/upload` dengan folder `/uploads/<folder>`.
6. Setelah respons ImageKit, frontend mencatat `fileId`, URL, path, dan folder ke `media_assets`; retry metadata tidak mengirim ulang bytes.
7. UI menampilkan alert/status dan memasukkan aset ke daftar media.

Request gagal di langkah 3, pada preflight CORS. Langkah tanda tangan, upload bytes, pencatatan metadata, dan pembaruan daftar belum terjadi. Tidak ada file yang diunggah atau dihapus selama diagnosis ini.

## Bukti produksi yang aman

- MCP melaporkan Edge Function `imagekit` **ACTIVE**, versi 1, dengan `verify_jwt: true`.
- Log function pada `2026-12-21 06:05:46`, `06:06:01`, dan `06:06:09 UTC` berisi OPTIONS 204 untuk endpoint function. Tidak ditemukan POST ke function pada jendela tersebut.
- Pemeriksaan OPTIONS langsung dengan header browser menunjukkan hasil yang sama untuk dua origin:
  - Request `Origin: http://127.0.0.1:5173` → 204, `Access-Control-Allow-Origin: https://himatika-uinsgd.vercel.app/`.
  - Request `Origin: http://localhost:5173` → 204, header `Access-Control-Allow-Origin` tetap origin situs produksi di atas.
- `Access-Control-Allow-Headers` mengizinkan `authorization`, `x-client-info`, `apikey`, dan `content-type`; `Access-Control-Allow-Methods` mengizinkan `POST, OPTIONS`. Jadi penyebabnya adalah nilai origin, bukan daftar method/header.
- Pada rentang waktu yang sama terlihat request role RPC terautentikasi berhasil 200. Ini mendukung bahwa sesi browser aktif untuk Supabase, tetapi JWT function sendiri tidak dapat dinilai karena POST tidak sampai ke function.
- Error yang dilaporkan browser adalah `Failed to send a request to the Edge Function`, konsisten dengan fetch yang diblokir CORS sebelum mendapatkan respons HTTP.

## Asal masalah

- **CORS: terbukti.** Header allow-origin produksi tidak cocok dengan origin lokal. Karena nilainya berakhiran `/`, ia juga tidak cocok dengan origin browser situs produksi yang normalnya tidak memiliki trailing slash.
- **Frontend: bukan penyebab request gagal.** Pemanggilan `functions.invoke` memakai Supabase client aktif. Penanganan error fetch sebelumnya meneruskan pesan SDK yang generik, sehingga tidak menunjukkan kelas error/CORS.
- **JWT/auth: belum terbukti sebagai penyebab.** Role RPC berhasil untuk sesi browser pada rentang waktu terkait; POST function tidak tercatat sehingga `verify_jwt` tidak sempat dievaluasi.
- **Edge Function/signature/ImageKit: belum diuji pada request tersebut.** Tidak ada POST ke function, jadi secret, signature, dan koneksi ImageKit tidak terlibat dalam kegagalan yang terbukti.

Source function produksi tidak sama dengan source lokal. Source produksi menghapus aset melalui `hasAsset`; source lokal yang ada memeriksa referensi konten melalui `getDeleteStatus`. Source lokal juga menormalkan trailing slash, sedangkan source produksi yang terbaca tidak. Status/deployment metadata MCP tidak menyediakan daftar nama secret; source menunjukkan function membutuhkan `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_PUBLIC_KEY`, dan membaca `ALLOWED_ORIGIN`. Nilai secret tidak diperiksa atau ditampilkan.

Endpoint frontend memakai default `https://ik.imagekit.io/sp33ajhm6`, sesuai akun target HIMATIKA.

## Perubahan lokal

- `supabase/functions/imagekit/handler.ts`: `ALLOWED_ORIGIN` kini menerima daftar origin dipisah koma, menghapus trailing slash konfigurasi, dan hanya mengembalikan allow-origin yang cocok dengan header request. Origin yang tidak diizinkan tidak mendapat header CORS.
- `supabase/functions/imagekit/handler.test.mjs`: menambah tes allowlist untuk localhost dan 127.0.0.1, serta origin yang tidak diizinkan.
- `src/lib/api/functionErrors.js` dan test-nya: membedakan `FunctionsFetchError`, `FunctionsRelayError`, dan `FunctionsHttpError` dengan status/pesan aman.
- `src/lib/api/shared.js`: mencatat operasi ImageKit dan kelas/status error tanpa mencatat request, header, token, atau objek error mentah.

Pada tahap diagnosis, perubahan function hanya ada di source lokal. Setelah persetujuan eksplisit, perubahan CORS dan deployment function diterapkan seperti dicatat pada bagian “Penerapan produksi setelah persetujuan”. Nilai secret ImageKit, database, dan aset ImageKit tidak diubah.

## Verifikasi

- `npm.cmd run lint`: lulus.
- `node --test src/**/*.test.mjs supabase/functions/imagekit/handler.test.mjs`: **76 tes lulus, 0 gagal**.
- `npm.cmd run build`: lulus. Vite tetap melaporkan bundle utama di atas 500 kB; Node juga melaporkan deprecation `module.register()`.

Laporan CRUD sebelumnya mencatat 51 tes frontend. Angka saat ini 76 mencakup suite Edge Function (termasuk tes CORS baru) dan tes klasifikasi error function yang baru ditambahkan. Angka 61 tidak ada pada laporan CRUD yang diperiksa; command di atas adalah hitungan aktual penuh yang dijalankan sekarang.

## Penerapan produksi setelah persetujuan

Supaya situs live dan dua origin lokal didukung, diperlukan konfigurasi daftar origin tanpa trailing slash:

`https://himatika-uinsgd.vercel.app,http://127.0.0.1:5173,http://localhost:5173`

Atas persetujuan eksplisit, `ALLOWED_ORIGIN` diatur ke allowlist tersebut dan hanya function `imagekit` dideploy. CLI melaporkan upload source `index.ts` dan `handler.ts`; MCP kemudian melaporkan function **ACTIVE versi 3**, deployment id berakhiran `_3`, serta `verify_jwt: true`. Source aktif memuat pemilihan origin dari allowlist dan fungsi pemeriksaan referensi aset lokal yang dimaksud.

Pemeriksaan OPTIONS setelah deployment:

| Origin | HTTP | `Access-Control-Allow-Origin` | Hasil |
| --- | ---: | --- | --- |
| `http://127.0.0.1:5173` | 204 | `http://127.0.0.1:5173` | Diizinkan |
| `http://localhost:5173` | 204 | `http://localhost:5173` | Diizinkan |
| `https://himatika-uinsgd.vercel.app` | 204 | `https://himatika-uinsgd.vercel.app` | Diizinkan |
| `https://evil.example` | 204 | Tidak ada | Tidak diizinkan |

Semua preflight mengembalikan metode `POST, OPTIONS` dan header `authorization, x-client-info, apikey, content-type`. Log function terbaru menunjukkan empat OPTIONS 204 pada deployment `_3`; tidak ada POST, upload, atau penghapusan dalam verifikasi ini. Jadi CORS sudah terverifikasi, sedangkan jalur JWT/signing/ImageKit belum diuji pasca-deploy.

## Pengujian manual berikutnya

Pengujian upload belum dilakukan sesuai batas tahap ini. Bila pengujian browser dilakukan kemudian, buka `http://127.0.0.1:5173/admin`, login sendiri, lalu Media Library → folder `test/admin-dashboard` → unggah satu PNG/JPG/WebP kecil. Pastikan status berhasil, aset muncul di daftar, dan URL memakai endpoint `sp33ajhm6`. Jangan menghapus aset kecuali aset TEST yang baru dibuat. Jika gagal, salin alert dan log aman `operation/status/code/message`; jangan sertakan request headers, password, token, cookie, atau secret.

