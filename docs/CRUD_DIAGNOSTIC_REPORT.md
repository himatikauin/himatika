# Diagnosis CRUD Admin HIMATIKA

Tanggal pemeriksaan: 21 Desember 2026

## Alur CRUD yang diperiksa

- Form umum `CrudModule` di `src/admin/AdminApp.jsx` menangani tambah dan edit dengan `save`, serta hapus dengan `remove`. Modul Acara, Eksplorasi, UKB, Bidang, Pengurus, dan Program Kerja memakai jalur ini.
- Pengaturan situs memiliki form tersendiri dan menyimpan lewat `saveSettings`.
- Layanan per tabel ada di `src/lib/api/events.js`, `explores.js`, `ukb.js`, `organization.js`, `programs.js`, dan `settings.js`.
- Form mengosongkan pesan lama ketika submit dimulai, menunggu operasi selesai, lalu menampilkan status melalui `role="alert"` atau `role="status"`.
- Sebelum edit/hapus, beberapa layanan membaca data lama untuk menentukan aset yang perlu dibersihkan. Error pada baca awal itu juga diberi konteks operasi dan tabel.

## Masalah yang ditemukan

1. `unwrap()` melempar error Supabase mentah tanpa metadata operasi/tabel dan tanpa sanitasi pesan.
2. Layanan UKB mengganti kegagalan izin dengan pesan generik. Layanan pengaturan juga menyembunyikan error RLS di balik pesan generik. Ini menutupi kode dan pesan Supabase yang dapat membedakan RLS, constraint, dan kegagalan lain.
3. Kegagalan jaringan dapat melempar sebelum `unwrap()` menerima hasil Supabase, sehingga tidak mendapat pencatatan kontekstual.
4. `CrudModule.refresh()` menangkap kegagalan daftar secara internal. Setelah mutasi berhasil, pemanggil sebelumnya dapat tetap menampilkan sukses walaupun daftar gagal dimuat ulang.
5. Operasi DELETE tidak meminta representasi baris terhapus. PostgREST dapat menjawab sukses tanpa error walaupun RLS memfilter baris target, sehingga UI berpotensi menyatakan penghapusan berhasil padahal tidak ada baris yang terhapus.
6. Kedua berkas bernama `007` berisi perubahan berbeda: satu menambah `departments.photo_url`, satu mengisi data placeholder. Riwayat migrasi produksi tidak tersedia melalui MCP; kedua skrip tidak boleh diasumsikan belum pernah diterapkan.

## Perbaikan kode lokal

- Ditambahkan `src/lib/api/errors.js` untuk membentuk error operasi Supabase aman dan mencatat field terstruktur: `operation`, `table`, `status`, `code`, dan `message` yang disanitasi. Pesan dibatasi 500 karakter; pola bearer token, JWT, password, secret, dan key disamarkan. Tidak ada objek error mentah yang dicatat.
- Semua mutasi CRUD (INSERT, UPDATE, DELETE, serta UPSERT pengaturan) kini memakai wrapper async yang juga menangkap kegagalan jaringan. Query baca pendahuluan pada jalur edit/hapus diberi konteks pula.
- DELETE meminta satu baris hasil melalui `.select('id').single()`. Respons tanpa baris menjadi error PGRST116, bukan status sukses palsu.
- Pesan asli Supabase yang sudah disanitasi sekarang diteruskan ke UI, bukan diganti pesan RLS generik. Validasi lokal tetap menampilkan pesan validasinya sendiri dan tidak dicatat seolah-olah operasi database telah terjadi.
- `CrudModule` membedakan operasi gagal, operasi berhasil, dan operasi berhasil tetapi daftar gagal dimuat ulang. Form pengaturan menunjukkan status simpan dan menonaktifkan tombol saat proses berlangsung.
- Tidak ada perubahan database, RLS, RPC, atau file migration yang diterapkan.

## Rekonsiliasi nomor migration 007

File historis dipertahankan tanpa perubahan: `007_himatika_department_photo.sql` adalah perubahan schema, sedangkan `007_himatika_placeholder_content.sql` adalah pengisian data placeholder. Nomor duplikat tidak aman dibereskan dengan mengganti nama atau menjalankan ulang file, sebab beberapa migration pernah dijalankan manual dan database tidak menyimpan ledger migration yang dapat diverifikasi.

Langkah aman untuk ke depan: perlakukan dua file 007 sebagai riwayat yang sudah ada dan jangan masukkan ulang ke deployment. Buat migration baru dengan nomor berikutnya yang belum dipakai hanya untuk perubahan baru. Sebelum memakai Supabase CLI pada project ini, rekonsiliasi baseline dan catatan penerapan manual di lingkungan kontrol perubahan terpisah; jangan menjalankan `db push` terhadap project produksi berdasarkan nama file saja.

## Hasil pengujian

- `npm.cmd run lint`: lulus.
- `node --test src/**/*.test.mjs`: 51 tes lulus, 0 gagal. Mencakup hasil INSERT/UPDATE/DELETE, delete tanpa baris (PGRST116), RLS, validasi, jaringan, sanitasi log, dan pesan/status UI.
- `npm.cmd run build`: lulus. Vite memberi peringatan bahwa bundle JS utama melebihi 500 kB dan peringatan deprecation Node `module.register()`; bukan kegagalan build.

Pengujian menggunakan hasil Supabase tiruan dan tidak menulis ke project produksi.

## Error yang masih memerlukan reproduksi browser

Belum ada pesan kegagalan aktual dari sesi browser yang mengalami masalah. Karena itu belum dapat dipastikan apakah kegagalan produksi berasal dari nilai/constraint payload, policy yang dievaluasi pada sesi tersebut, token/session yang kedaluwarsa, jaringan, atau versi frontend yang sedang terdeploy. Reproduksi berikutnya perlu mencatat pesan alert dan log aman `operation/table/status/code/message`; jangan menyalin request headers, password, token, atau secret.
