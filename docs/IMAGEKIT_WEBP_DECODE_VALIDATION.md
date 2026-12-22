# Validasi Full Decode WebP — HIMATIKA

**Tanggal:** 17 Desember 2026  
**Cakupan:** dua aset WebP yang sebelumnya berstatus NEEDS_REVIEW  
**Status tindakan:** Audit lokal selesai. Aset backup, manifest, source, konfigurasi project, ImageKit, dan Supabase tidak diubah. Tidak ada upload, deployment, SQL, commit, atau push.

## Metode decoder

- Pemeriksaan awal menemukan dwebp, FFmpeg, ImageMagick/magick, dan vips tidak tersedia.
- FFmpeg tidak berhasil diambil dari [build Windows yang ditautkan halaman unduhan FFmpeg](https://www.gyan.dev/ffmpeg/builds/) karena server mengembalikan HTTP 503. Tidak ada arsip FFmpeg tersimpan.
- Decoder portabel disediakan dengan mengambil paket [webp-wasm versi 1.0.6](https://www.npmjs.com/package/webp-wasm) ke direktori temporary, lalu mengekstraknya di sana. Paket memakai codec WebP/WebAssembly yang berasal dari Squoosh/libwebp dan mendekode gambar ke buffer piksel RGBA.
- Paket tidak dipasang di project, tidak ditambahkan ke package.json/package-lock, tidak mengubah PATH atau konfigurasi sistem, dan tidak membutuhkan hak administrator.
- Perintah pengambilan paket di temporary: `npm.cmd pack webp-wasm --pack-destination "%TEMP%\himatika-imagekit-review"`; arsip diekstrak ke folder temporary yang sama dengan `tar.exe -xf`. Perintah decode yang dijalankan:
  node.exe "%TEMP%\himatika-imagekit-review\decode-webp.cjs"
- Skrip sementara membaca kedua file backup, memanggil webp.decode, memeriksa bahwa panjang hasil sama dengan width × height × 4, lalu menyimpan RGBA sebagai PNG menggunakan zlib dan encoder PNG kecil berbasis Node. Ukuran RGBA yang cocok dengan seluruh dimensi membuktikan keluaran piksel penuh tersedia untuk masing-masing gambar.
- Exit code proses Node: **0**. Kedua aset mengeluarkan FULL_DECODE_SUCCESS tanpa error.
- PNG full-resolution serta preview berskala disimpan hanya di:
  %TEMP%\himatika-imagekit-review\

## Hasil per aset

| Aset backup | Decoder dan versi | Dimensi decode | RGBA penuh | Hasil ekspor PNG | Hasil visual | Status akhir |
|---|---|---:|---:|---:|---|---|
| brand/logoHimabdi.webp | webp-wasm 1.0.6 (WebAssembly codec Squoosh/libwebp), Node.js v26.15.0 | 6130 × 5917 px | 145,084,840 bytes; sesuai 6130 × 5917 × 4 | logoHimabdi-decoded.png — 11,186,129 bytes. Preview skala: logoHimabdi-preview.png — 701,272 bytes (1200 × 1158). | Lambang berwarna kuning, oranye, biru, dan hijau pada latar transparan. Bentuk tepi bersih; tidak tampak garis/artefak berat seperti preview terdahulu. | **VERIFIED** |
| other/mainHero.webp | webp-wasm 1.0.6 (WebAssembly codec Squoosh/libwebp), Node.js v26.15.0 | 3692 × 2076 px | 30,658,368 bytes; sesuai 3692 × 2076 × 4 | mainHero-decoded.png — 20,676,953 bytes. Preview skala: mainHero-preview.png — 2,235,039 bytes (1200 × 675). | Foto kelompok HIMATIKA dengan jaket merah di area luar ruang; gambar tampil utuh dan proporsional, tidak tampak kegagalan decode. | **VERIFIED** |

### Exit code dan error

Satu proses decode memproses kedua file secara berurutan. Proses selesai dengan **exit code 0**. Hasil tercetak:

- logoHimabdi: FULL_DECODE_SUCCESS, 6130 × 5917, 145,084,840 byte RGBA.
- mainHero: FULL_DECODE_SUCCESS, 3692 × 2076, 30,658,368 byte RGBA.
- Tidak ada error decode. Panjang buffer RGBA pada masing-masing aset tepat sama dengan jumlah piksel × 4 channel.

## Perbandingan preview logo Himabdi

Preview terdahulu menampilkan artefak garis/warna yang berat. Setelah full decode menggunakan webp-wasm, hasil PNG full-resolution dan preview 1200 × 1158 menunjukkan logo bersih, tanpa garis horizontal atau kerusakan visual tersebut. Ini menjadi bukti bahwa artefak yang terlihat pada preview terdahulu berasal dari jalur preview/penskalaan/penampilan, bukan dari hasil decode bitstream WebP. Integritas file dibuktikan untuk decoder yang digunakan; file backup tidak dimodifikasi.

## Status akhir

- brand/logoHimabdi.webp — **VERIFIED**. Struktur RIFF/WEBP telah dicatat pada laporan audit sebelumnya; full decode independen berhasil, dimensi serta buffer piksel konsisten, dan hasil visual bersih.
- other/mainHero.webp — **VERIFIED**. Full decode independen berhasil, dimensi hasil decode 3692 × 2076, buffer piksel konsisten, dan hasil visual tampak utuh.

Status ini berlaku untuk validitas file backup dan decode lokal. Ini bukan klaim bahwa URL akun ImageKit lama masih aktif atau bahwa file telah diunggah ke akun tujuan.

