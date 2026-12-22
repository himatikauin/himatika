# Persiapan Migrasi Aset ImageKit — HIMATIKA

**Baseline konsolidasi:** 17 Desember 2026  
**Tujuan ImageKit:** ID `sp33ajhm6`, endpoint `https://ik.imagekit.io/sp33ajhm6`  
**Endpoint sumber lama yang dirujuk source:** `https://ik.imagekit.io/mddeta8rw`  
**Supabase project ref:** `mzbzjsgxldduyhpnxxii`  
**Status:** Persiapan/dokumentasi. Tidak ada aset yang diunggah; seluruh status manifest masih `pending`.

## Ringkasan

| Pemeriksaan | Hasil |
|---|---:|
| File backup | 73 |
| Total ukuran | 156,690,918 bytes |
| PNG | 20 |
| WebP | 53 |
| SHA-256 cocok dengan manifest | 73/73 |
| Duplikat checksum | 0 |
| Used (kandidat batch prioritas) | 18 |
| Uncertain (belum masuk prioritas) | 55 |
| Unused terkonfirmasi | 0 |
| Status migrasi | 73 `pending` |
| File dengan `old_url` terisi | 18 |
| File dengan `old_file_id` | 0 |

**Used** adalah kategori bukti penggunaan website dan mencakup 18 kandidat yang dapat diprioritaskan setelah persetujuan. **old_url** adalah ketersediaan nilai URL lama dalam manifest. Keduanya metrik berbeda, meskipun pada manifest saat ini masing-masing berjumlah 18. Tidak ada bukti bahwa URL lama masih aktif karena tidak diuji ke layanan. Tidak ada aset yang sudah dimigrasikan.

## 1. Lokasi dan inventaris backup

Folder backup: `migration-assets/imagekit-backup/` (di dalam workspace). Scan rekursif mengecualikan `.git`, `node_modules`, dan `dist`. Struktur dan nama file asli dipertahankan.

| Folder relatif | File | Ukuran total (bytes) |
|---|---:|---:|
| `bidang/logo` | 9 | 703,228 |
| `bidang/pic` | 10 | 25,429,734 |
| `brand` | 9 | 1,652,764 |
| `event/absolute` | 5 | 8,715,424 |
| `event/gamma` | 12 | 18,840,840 |
| `event/himaabdi` | 5 | 11,981,302 |
| `event/stukom` | 10 | 40,416,988 |
| `event/teorema` | 10 | 41,127,226 |
| `other` | 3 | 7,823,412 |
| **Total** | **73** | **156,690,918** |

| Ekstensi | File | Ukuran total (bytes) |
|---|---:|---:|
| PNG | 20 | 31,054,588 |
| WebP | 53 | 125,636,330 |
| **Total** | **73** | **156,690,918** |

## 2. Integritas file dan manifest

Manifest: [IMAGEKIT_MIGRATION_MANIFEST.csv](IMAGEKIT_MIGRATION_MANIFEST.csv).

Rekonsiliasi 17 Desember 2026 mencocokkan setiap path hasil scan dengan folder/nama file manifest, ukuran byte, dan SHA-256. Hasilnya: 73 file cocok, tidak ada path hilang/duplikat, tidak ada file manifest tanpa backup, tidak ada checksum mismatch, dan tidak ada duplikat checksum. Semua 73 status tetap `pending`; `new_file_id` dan `new_url` belum diisi.

### Dua aset yang sebelumnya dicatat belum ditemukan

| File backup | Ukuran | Dimensi | SHA-256 | Bukti source dan status |
|---|---:|---:|---|---|
| `other/mainHero.webp` | 2,861,080 bytes | 3692 × 2076 px, dari header VP8 | `b81c1004e97f59a10cef30804364741de45349c1d6f3b9e4e0755624dac4e0fd` | Path `/assets/mainHero.webp` dipakai di `src/components/Hero.jsx` dan dirujuk skrip restore opsional. Visual ditinjau; **Used**. Decoder WebP lokal tidak tersedia, sehingga decode penuh tetap perlu divalidasi sebelum migrasi. |
| `other/kabinetEsca_jpg.png` | 4,921,626 bytes | 2601 × 1734 px, dibaca decoder PNG lokal | `2acf21e4dd528b56840fcc6c742ca3668a76c3fc1c04a601af01ed18ddbcf83f` | `src/data/explore.js` merujuk URL lama `/assets/kabinetEsca.jpg`; gambar ditinjau dan menampilkan foto kelompok bertuliskan “KABINET ESCALOGIA 2025–2026”. Kecocokan konten dan konteks mendukung **Used**. |

Nama lokal file kabinet adalah PNG dan berbeda dari ekstensi/path URL lama. Manifest mempertahankan nama serta format backup asli; jangan mengubah file sumber.

## 3. Kategori dan cakupan prioritas

| Kategori manifest | Jumlah | Keputusan persiapan |
|---|---:|---|
| Used | 18 | Kandidat batch prioritas setelah persetujuan dan verifikasi pemetaan. Belum diunggah. |
| Uncertain | 55 | Belum masuk batch prioritas. Pertahankan kategori sampai ada bukti baru; jangan mengunggah berdasarkan kemiripan nama/folder saja. |
| Unused terkonfirmasi | 0 | Tidak ada file yang diklasifikasikan Unused dalam manifest. |

Semua 18 baris Used mempunyai `source_ref` dan `evidence` di CSV. Manifest memuat 18 `old_url` dan 0 `old_file_id`. Ketersediaan URL lama tidak menyatakan URL masih hidup atau fileId lama diketahui.

55 Uncertain mencakup kandidat `bidang/logo`, `bidang/pic`, aset brand tambahan tanpa pemanggilan langsung yang tegas, dan galeri gamma/stukom/teorema yang nama file backup-nya memakai tanda kurung sementara path source membentuk nama numerik tanpa tanda kurung. Kategori tersebut tidak diubah tanpa bukti.

### Sumber penggunaan yang telah dicocokkan

- **Homepage:** Hero memakai `/assets/mainHero.webp`.
- **Branding:** Navbar merujuk `/assets/brand/hima.webp`; logo event dipetakan oleh `src/data/event.js`.
- **Events:** `src/data/event.js` membentuk path galeri, dan komponen EventSection/EventCard/EventModal merendernya. Asset yang belum cocok tepat tetap Uncertain.
- **Explores:** `src/data/explore.js` memiliki URL MatLib dan kabinetEsca; MatLib serta foto kabinet yang cocok tercatat Used.
- **Profile, organization members, departments, UKB, programs:** source/API dirancang memakai data dinamis Supabase. Remote project tidak memiliki tabel `public` yang tersedia saat audit, sehingga tidak ada record URL aktual untuk membuktikan pemakaian kandidat `bidang/*`.

## 4. Proyek Supabase dan database

Project ref target yang dikonfirmasi: `mzbzjsgxldduyhpnxxii` (URL API `https://mzbzjsgxldduyhpnxxii.supabase.co`).

Supabase MCP read-only sebelumnya mengembalikan migration metadata kosong, tanpa tabel/policies di `public`, tanpa `media_assets` atau RPC yang diperlukan, tanpa bucket, dan tanpa Edge Function terdaftar. Tidak ada SQL yang dijalankan untuk dokumen ini. Riwayat migration kosong tidak membuktikan riwayat SQL Editor; keadaan skema yang teramati tetap tidak menampilkan tabel aplikasi.

### Migration 004 dan `core_values`

Migration 004 memuat:

```sql
alter table public.site_settings drop column if exists core_values;
```

Jika kolom ada, operasi ini menghapus kolom dan nilainya. Source scan sebelumnya tidak menemukan pemakaian `core_values` di frontend, tetapi itu tidak membuktikan database tidak menyimpan data. Karena tabel `site_settings` tidak terlihat pada metadata remote, keberadaan/nilai kolom tidak dapat dipastikan dalam audit ini. Sebelum Migration 004 diterapkan, operator dengan izin harus memeriksa kolom dan mengekspor nilainya; pemilik harus memutuskan preservasi atau penghapusan. Jangan lanjut bila status/data belum jelas.

Migration 001–005 juga membuat RLS/policies, tabel, relasi, seed/backfill, fungsi dan trigger. Sebelum penerapan manual Dashboard: konfirmasi project ref, backup database, review tiap file, cek keadaan aktual, jalankan berurutan setelah approval eksplisit, dan verifikasi objek serta RLS/policy. Jika ada error, berhenti dan rekonsiliasi; jangan rerun buta. Skrip `supabase/optional/restore_event_images.sql` tetap opsional dan bukan bagian urutan migration.

## 5. ImageKit dan keamanan Edge Function

- Target: ImageKit ID `sp33ajhm6`, endpoint `https://ik.imagekit.io/sp33ajhm6`. Endpoint lama yang dirujuk source: `https://ik.imagekit.io/mddeta8rw`.
- Source lokal fungsi: `supabase/functions/imagekit/index.ts` dan `handler.ts`. Fungsi remote belum terdaftar dalam hasil MCP terakhir yang didokumentasikan; deployment belum dilakukan.
- Function menggunakan `IMAGEKIT_PRIVATE_KEY` dan `IMAGEKIT_PUBLIC_KEY` dari runtime secrets. Private key tidak dibaca, dicetak, atau disalin.
- Handler mensyaratkan Authorization, memeriksa staf melalui RPC `is_himatika_admin` dengan JWT caller, dan melayani aksi sign/delete hanya bagi staf.
- Signing menggunakan HMAC-SHA1, token UUID, dan TTL default 300 detik. Browser menerima public key/signature/token lalu mengunggah langsung ke ImageKit.
- Delete memvalidasi fileId dan mensyaratkan aset tercatat di `media_assets`; private key dipakai server-side. Aset tak tercatat tidak dihapus melalui alur ini.
- Verifikasi JWT bergantung pada konfigurasi Supabase Edge Function. Karena fungsi belum dideploy, setting `verify_jwt` remote belum bisa diperiksa; pastikan aktif dan uji token invalid/expired setelah deployment.
- Origin produksi yang dikonfirmasi: `https://himatika-uinsgd.vercel.app`. Rencanakan `ALLOWED_ORIGIN` ke nilai itu; kode handler memakai wildcard bila tidak disetel dan mengatur response header CORS, bukan validasi server-side Origin. JWT dan pemeriksaan staf tetap wajib.
- Remote belum memiliki tabel, RLS/policies, RPC, atau Function yang diperlukan. Jangan mengaktifkan alur upload/delete sebelum schema dan kontrol akses diverifikasi.
- Alur upload browser membatasi ukuran 5 MiB. File `event/stukom/(1).webp` berukuran 6,403,256 bytes namun tetap Uncertain dan tidak termasuk kandidat batch. Jika bukti baru kelak menjadikannya Used, jalur upload harus ditinjau tanpa mengubah backup asli.

## 6. Panduan dan kriteria migrasi setelah persetujuan

Tahap berikut adalah rencana saja. Persetujuan umum rencana tidak mengizinkan tindakan tulis individual.

1. Konfirmasi project ref di Dashboard dan buat backup database yang dapat dipulihkan.
2. Periksa keadaan tabel/kolom aktual dan tinjau Migration 001–005; tangani gate `core_values` sebelum Migration 004.
3. Terapkan migration satu per satu via Supabase Dashboard hanya setelah approval eksplisit, lalu verifikasi 9 tabel aplikasi, relasi, index, triggers/functions, RLS dan policies.
4. Siapkan secrets Function secara langsung oleh operator berwenang; atur origin produksi dan pastikan verifikasi JWT aktif.
5. Upload hanya 18 kandidat Used setelah bukti/pemetaan ditinjau. Pertahankan struktur/nama; isi `new_file_id` dan `new_url` dari hasil aktual. Jangan menganggap kandidat sebagai berhasil dimigrasikan sebelum verifikasi.
6. Uji setiap URL dan render gambar di bagian website terkait; verifikasi signature, staf/nonstaf, CORS, metadata `media_assets`, dan pembatasan delete.
7. Perbarui source/data hanya melalui tahap terpisah dengan persetujuan. Jangan hapus aset lama selama validasi/masa observasi.

### Kriteria sukses untuk cakupan prioritas

- 18 aset kandidat Used mendapat keputusan pemetaan final; semua yang disetujui memiliki bukti URL baru, fileId, dan validasi akses.
- 55 Uncertain tetap dikecualikan kecuali bukti baru ditinjau dan kategori disetujui.
- 73 file sumber tetap utuh; checksum backup tidak berubah.
- Seluruh referensi website yang masuk scope 18 aset bekerja setelah perubahan yang disetujui.
- Database/RLS/RPC/Edge Function lulus checklist keamanan dan fungsional setelah implementasi yang disetujui.
- Aset lama tetap tersedia sampai pemilik menyetujui penutupan. Tidak ada kriteria yang menyatakan upload sukses sebelum benar-benar diverifikasi.

### Checklist rollback untuk tahap implementasi

- Sebelum perubahan: simpan backup database, export URL lama, manifest dan file source; verifikasi backup dapat dipulihkan.
- Bila migration gagal: hentikan urutan, catat hasil, jangan rerun/menjatuhkan tabel spontan; minta review dan pulihkan snapshot atau corrective migration yang disetujui.
- Bila URL/function baru bermasalah: pertahankan aset lama; dengan approval kembalikan referensi source/data ke snapshot dan rollback deployment function bila dibutuhkan.
- Penghapusan aset akun lama merupakan tindakan terpisah yang memerlukan approval tersendiri setelah validasi final.

## 7. Risiko, blocker, dan keputusan terbuka

| Isu | Status |
|---|---|
| Checksum/inventaris backup | Lulus: 73/73 cocok, tidak ada mismatch atau duplikat. |
| 18 kandidat Used | Memiliki referensi dan bukti; perlu persetujuan pemetaan/upload, belum dimigrasikan. |
| 55 Uncertain | Tetap di luar batch prioritas. |
| `site_settings.core_values` | Tidak dapat diperiksa karena tabel remote tidak tersedia di metadata. Perlu inspeksi dan keputusan owner sebelum Migration 004. |
| Database Supabase | Schema aplikasi/RLS/RPC/media_assets belum terlihat pada project target; migrasi belum dilakukan. |
| Edge Function | Ada source lokal, belum terdaftar/deploy; setting JWT remote belum dapat diverifikasi. |
| WebP Hero | Header memberi dimensi dan viewer dapat menampilkan; decoder lokal tidak tersedia untuk decode penuh. |
| File besar | Satu file >5 MiB masih Uncertain; baru relevan jika kelak dikonfirmasi Used. |
| Aset lama dan endpoint | URL lama teridentifikasi dari source, tetapi belum diuji aktif; aset lama tidak dihapus. |
| Secret/key ImageKit | Tidak diperiksa; pengelolaan harus dilakukan operator langsung di secret manager. |

Approval terpisah tetap dibutuhkan untuk database migration, upload kandidat, Function secrets/CORS, deploy Function, perubahan URL source/data, rilis website, dan penghapusan aset lama. Tidak ada tindakan tersebut dilakukan dalam tahap dokumentasi.

## 8. Catatan historis dan rekonsiliasi

- **17 Desember 2026 — inventaris pertama:** ditemukan 71 file (19 PNG, 52 WebP, 148,908,212 bytes). Status saat itu belum memasukkan dua aset di `other`.
- **17 Desember 2026 — penemuan dua file tambahan:** `other/mainHero.webp` dan `other/kabinetEsca_jpg.png` diverifikasi terhadap source/visual dan masuk manifest sebagai Used. Inventaris menjadi 73 file.
- **17 Desember 2026 — rekonsiliasi final:** scan dan manifest cocok 73/73 path, ukuran, dan SHA-256; tidak ada file hilang, duplikat atau mismatch. Kategori final 18 Used, 55 Uncertain, 0 Unused terkonfirmasi.
- Catatan historis “mainHero/kabinetEsca tidak ditemukan” dan inventaris 71 adalah status sebelum dua file ditemukan; bukan blocker saat ini.
- Jumlah aset dengan `old_url` merupakan kolom manifest terpisah dari kategori Used. Baseline manifest saat konsolidasi memiliki 18 URL terisi dan 18 Used; jumlah tersebut kebetulan sama, definisinya berbeda.

### Approval gates

1. Konfirmasi hasil final dan 18 kandidat Used.
2. Approval terpisah untuk menerapkan database migration.
3. Approval upload aset ke akun baru.
4. Approval pengaturan Function secrets/CORS dan deployment Edge Function.
5. Approval perubahan URL source/database dan rilis website.
6. Approval terpisah sebelum menghapus aset lama (jika diminta).

**Status akhir dokumen:** Konsolidasi angka dan rencana selesai; **implementasi belum dilakukan**. Semua status manifest tetap `pending`.


