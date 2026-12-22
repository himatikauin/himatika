# Audit Final Pemetaan Source ke Aset ImageKit

**Tanggal audit:** 17 Desember 2026  
**Cakupan:** 18 baris `Used` dari `docs/IMAGEKIT_MIGRATION_MANIFEST.csv`  
**Target endpoint yang direncanakan:** `https://ik.imagekit.io/sp33ajhm6`  
**Status:** Audit saja. Manifest, source, backup, layanan, database, dan konfigurasi tidak diubah. URL lama tidak diuji ke ImageKit.

## Ringkasan

- 18 aset `Used` ditelusuri ke source dan path backup.
- File dan checksum backup diperiksa ulang untuk 18 aset: ukuran sesuai nilai manifest dan SHA-256 cocok 18/18. Signature RIFF/WEBP teramati pada 17 file `.webp`; signature PNG teramati pada `kabinetEsca_jpg.png`.
- 15 aset berstatus `VERIFIED`; tiga aset berstatus `NEEDS_REVIEW` karena batas decode/preview atau ketidakcocokan ekstensi.
- `other/mainHero.webp` benar-benar dirender oleh Hero, tetapi belum lulus validasi decode penuh dengan decoder independen. Viewer dapat menampilkan preview; Python Pillow tidak tersedia di lingkungan audit.
- `brand/logoHimabdi.webp` memiliki path source yang cocok, tetapi preview yang dihasilkan alat inspeksi tampak berartefak berat; belum dipastikan apakah artefak berasal dari file atau decoder/preview.
- `other/kabinetEsca_jpg.png` dipakai sebagai URL lama berakhiran `.jpg`, sedangkan file backup berformat PNG. Isi visual sesuai dengan kabinet, tetapi perubahan format/path tujuan perlu keputusan.
- Referensi multi-source: `logoAbsolute.webp`, `logoHimabdi.webp`, `logoTeo.webp`, dan `logoGamma.webp` didefinisikan di `src/data/event.js`, dirender oleh `src/components/EventModal.jsx`, dan turut disebut dalam `supabase/optional/restore_event_images.sql`. Skrip SQL tersebut opsional, bukan bukti bahwa browser menjalankannya.
- 55 aset kategori Uncertain tidak dinilai ulang atau dipromosikan oleh audit ini.

## Cara membaca status

- **VERIFIED**: source yang aktif membentuk path/URL yang cocok dengan pola tujuan lama dan fungsi render ditemukan. Preview gambar diperiksa bila dapat ditampilkan. Ini memverifikasi pemetaan lokal, bukan ketersediaan URL lama atau hasil upload baru.
- **NEEDS_REVIEW**: ada batas validasi decode atau ketidakcocokan format/ekstensi yang perlu dibereskan sebelum pemetaan tujuan ditetapkan.
- **NOT_VERIFIED**: pemetaan tidak dapat didukung oleh bukti yang tersedia. Tidak ada aset dalam kelompok Used ini yang diberi status tersebut.

## Inventaris 18 aset Used

Endpoint lama disingkat sebagai **L** = `https://ik.imagekit.io/mddeta8rw`. URL baru di kolom rekomendasi adalah path yang disarankan pada akun tujuan, bukan URL yang sudah diuji atau dibuat.

| # | Path backup | Referensi source dan lokasi penggunaan | URL/path lama | Bukti pemetaan / format dan preview | Status | Rekomendasi path tujuan |
|---:|---|---|---|---|---|---|
| 1 | `brand/hima.webp` | `src/components/Navbar.jsx:9,37` — logo navbar langsung `<img>` | `L/assets/brand/hima.webp?tr=w-100` | URL eksplisit dan berformat WebP; preview berupa lambang HIMATIKA. | VERIFIED | `/assets/brand/hima.webp` |
| 2 | `brand/logoAbsolute.webp` | `src/data/event.js:21`; dirender kondisional oleh `src/components/EventModal.jsx:32-42` | `L/assets/brand/logoAbsolute.webp` | Event ABSOLUTE memasukkan logo sebagai path; modal menggunakan IKImage. Preview berupa logo ABSOLUTE 2025. Disebut juga oleh restore SQL opsional. | VERIFIED | `/assets/brand/logoAbsolute.webp` |
| 3 | `brand/logoGamma.webp` | `src/data/event.js:61`; dirender kondisional oleh `src/components/EventModal.jsx:32-42` | `L/assets/brand/logoGamma.webp` | Data GAMMA FEST memasukkan path logo; modal menggunakan IKImage. Preview berupa identitas Gamma Fest. Disebut juga oleh restore SQL opsional. | VERIFIED | `/assets/brand/logoGamma.webp` |
| 4 | `brand/logoHimabdi.webp` | `src/data/event.js:31`; dirender kondisional oleh `src/components/EventModal.jsx:32-42` | `L/assets/brand/logoHimabdi.webp` | Path data HIMATIKA Mengabdi cocok; modal merendernya lewat IKImage. Preview dari alat inspeksi menampilkan artefak garis/warna berat; belum dipastikan apakah masalah ada pada file atau jalur decoder/preview. Disebut juga oleh restore SQL opsional. | NEEDS_REVIEW | `/assets/brand/logoHimabdi.webp` setelah validasi visual/decode |
| 5 | `brand/logoTeo.webp` | `src/data/event.js:42`; dirender kondisional oleh `src/components/EventModal.jsx:32-42` | `L/assets/brand/logoTeo.webp` | Data TEOREMA memasukkan path logo; modal menggunakan IKImage. Preview berupa simbol merah-oranye yang sesuai aset logo yang dirujuk. Disebut juga oleh restore SQL opsional. | VERIFIED | `/assets/brand/logoTeo.webp` |
| 6 | `event/absolute/1.webp` | `src/data/event.js:1-4,22`; EventCard memakai gambar pertama (`EventCard.jsx:20-22`), modal memakai seluruh galeri (`EventModal.jsx:61-80`) | `L/assets/img/event/absolute/1.webp` | Generator membuat `/assets/img/event/absolute/1.webp`; backup berformat WebP. Preview menampilkan peserta dan materi ABSOLUTE. | VERIFIED | `/assets/img/event/absolute/1.webp` |
| 7 | `event/absolute/2.webp` | `src/data/event.js:1-4,22`; galeri modal (`EventModal.jsx:61-80`) | `L/assets/img/event/absolute/2.webp` | Path galeri dinamis sesuai pola folder dan nomor; WebP. Preview acara dalam ruangan. | VERIFIED | `/assets/img/event/absolute/2.webp` |
| 8 | `event/absolute/3.webp` | `src/data/event.js:1-4,22`; galeri modal (`EventModal.jsx:61-80`) | `L/assets/img/event/absolute/3.webp` | Path galeri sesuai pola; WebP. Preview aktivitas peserta ABSOLUTE. | VERIFIED | `/assets/img/event/absolute/3.webp` |
| 9 | `event/absolute/4.webp` | `src/data/event.js:1-4,22`; galeri modal (`EventModal.jsx:61-80`) | `L/assets/img/event/absolute/4.webp` | Path galeri sesuai pola; WebP. Preview peserta sedang mengerjakan kegiatan/ujian. | VERIFIED | `/assets/img/event/absolute/4.webp` |
| 10 | `event/absolute/5.webp` | `src/data/event.js:1-4,22`; galeri modal (`EventModal.jsx:61-80`) | `L/assets/img/event/absolute/5.webp` | Path galeri sesuai pola; WebP. Preview peserta dan dekorasi bertema ABSOLUTE. | VERIFIED | `/assets/img/event/absolute/5.webp` |
| 11 | `event/himaabdi/1.webp` | `src/data/event.js:1-4,32`; EventCard pertama dan galeri modal | `L/assets/img/event/himaabdi/1.webp` | Path generator cocok dengan folder/file; WebP. Preview kegiatan pengabdian bersama warga/anak-anak. | VERIFIED | `/assets/img/event/himaabdi/1.webp` |
| 12 | `event/himaabdi/2.webp` | `src/data/event.js:1-4,32`; galeri modal | `L/assets/img/event/himaabdi/2.webp` | Path generator cocok; WebP. | VERIFIED | `/assets/img/event/himaabdi/2.webp` |
| 13 | `event/himaabdi/3.webp` | `src/data/event.js:1-4,32`; galeri modal | `L/assets/img/event/himaabdi/3.webp` | Path generator cocok; WebP. | VERIFIED | `/assets/img/event/himaabdi/3.webp` |
| 14 | `event/himaabdi/4.webp` | `src/data/event.js:1-4,32`; galeri modal | `L/assets/img/event/himaabdi/4.webp` | Path generator cocok; WebP. | VERIFIED | `/assets/img/event/himaabdi/4.webp` |
| 15 | `event/himaabdi/5.webp` | `src/data/event.js:1-4,32`; galeri modal | `L/assets/img/event/himaabdi/5.webp` | Path generator cocok; WebP. Preview menunjukkan kelompok kegiatan HIMATIKA Mengabdi. | VERIFIED | `/assets/img/event/himaabdi/5.webp` |
| 16 | `other/matlib.webp` | `src/data/explore.js:20-23`; dirender melalui `ExploreSection.jsx` dan `ExploreCard.jsx:13` | `L/assets/img/matlib.webp?updatedAt=1767177279743` | URL eksplisit menjadi thumbnail item MatLib; backup WebP. Preview berisi tulisan “Pengembangan Intelektual — Kabinet Escalogia HIMATIKA”. | VERIFIED | `/assets/img/matlib.webp` |
| 17 | `other/mainHero.webp` | `src/components/Hero.jsx:48,62-76`; IKImage eager sebagai background homepage | `L/assets/mainHero.webp` | Path eksplisit digunakan Hero dan disebut pada restore SQL opsional. Header WebP VP8 sebelumnya melaporkan 3692×2076; preview tersedia, tetapi decode penuh independen belum teruji. Validasi decode penuh diwajibkan sebelum upload/penetapan final. | NEEDS_REVIEW | `/assets/mainHero.webp` setelah decode penuh lulus |
| 18 | `other/kabinetEsca_jpg.png` | `src/data/explore.js:100-104`; thumbnail dirender oleh `ExploreCard.jsx:13` | `L/assets/kabinetEsca.jpg?updatedAt=1767177280111` | URL item Explore dan backup merujuk konten kabinet Escalogia; preview foto kelompok bertuliskan “KABINET ESCALOGIA 2025–2026”. Backup adalah PNG (2601×1734 dari catatan audit inventaris), sementara URL lama berakhiran JPG. | NEEDS_REVIEW | Pertahankan konten backup sebagai PNG pada `/assets/kabinetEsca_jpg.png`, atau tetapkan konversi/path JPG setelah persetujuan; jangan arahkan ke `.jpg` tanpa konversi yang benar. |

## Jalur render, fallback, dan penggunaan data

### Verifikasi file lokal

Pemeriksaan read-only ukuran, SHA-256, dan signature awal file menunjukkan seluruh 18 path tersedia dan digest cocok dengan nilai manifest (18/18). Signature kontainer mengonfirmasi 17 aset WebP dan satu aset PNG. Pemeriksaan signature tidak membuktikan bahwa seluruh payload WebP dapat didecode; karena itu status `mainHero.webp` dan `logoHimabdi.webp` tetap `NEEDS_REVIEW` sesuai temuan preview/decode.

### Website saat ini

- `src/App.jsx` mengimpor komponen statis, `events` dari `src/data/event.js`, lalu memberi data tersebut ke `EventSection`. Dengan demikian pola nomor gambar Absolute dan Himaabdi benar-benar menjadi data halaman publik saat ini.
- `EventCard` merender indeks `event.images[0]`; `EventModal` merender semua gambar galeri dan logo bila ada. Logo event baru diminta saat modal event terkait dibuka.
- `ExploreSection` mengambil `exploreItems` dari `src/data/explore.js`, membalik dan menggandakan daftar untuk efek scroll. `ExploreCard` merender thumbnail item; karena daftar digandakan tiga kali, item (termasuk MatLib dan kabinet Escalogia) dapat mempunyai beberapa instance DOM pada section yang sama.
- Navbar memuat logo secara langsung dari URL penuh. Hero memuat path ImageKit dengan endpoint lama. Endpoint lama juga dikonfigurasi di komponen event.
- Tidak ada fallback gambar eksplisit (misalnya `onError`) pada komponen-komponen ini.

### API Supabase terpisah

- `src/lib/himatikaApi.js` menyediakan fetch Supabase dengan fallback lokal, dan `src/lib/api/settings.js`, `events.js`, `explores.js`, `organization.js`, `ukb.js`, serta `programs.js` memetakan kolom URL gambar.
- Skema API dapat menerima URL runtime dari `hero_image_url`, logo/cover/gallery event, thumbnail explore, serta gambar UKB, anggota, program, dan organisasi. Data semacam itu tidak terbatas pada aset lokal di manifest.
- Namun entrypoint `src/App.jsx` yang diperiksa tidak mengimpor atau memanggil `fetchSiteContent` maupun API tersebut; ia memakai data statis untuk halaman yang diaudit. Karena itu, URL gambar yang mungkin disimpan di Supabase tidak dianggap pemakaian aktual dari 18 aset ini. Kondisi data remote tidak diperiksa dalam audit ini.
- Modul API menyediakan fallback jika Supabase tidak terkonfigurasi/gagal; fallback memiliki beberapa thumbnail eksternal, sebagian bidang gambar kosong. Referensi eksternal itu bukan kecocokan aset backup.

## Referensi gambar website yang belum tercatat sebagai Used

Pola event di `src/data/event.js` juga membuat galeri:
- `/assets/img/event/teorema/1.webp` sampai `10.webp`
- `/assets/img/event/stukom/1.webp` sampai `10.webp`
- `/assets/img/event/gamma/1.webp` sampai `12.webp`

Ketiganya dapat dirender oleh komponen event statis melalui EventCard/modal. Namun file backup terkait memakai pola nama berbeda (catatan inventaris sebelumnya menunjukkan nama berkaitan dengan tanda kurung pada beberapa event); tidak ada bukti pemetaan satu-ke-satu yang cukup untuk menaikkan aset-aset tersebut. Oleh sebab itu tidak ada yang ditambahkan ke 18 Used dalam laporan ini; tetap berstatus Uncertain pada manifest. Restore SQL opsional menyebut path-path itu, tetapi skrip tersebut bukan bukti file dengan path itu tersedia dalam backup.

Referensi gambar dinamis melalui API Supabase juga berpotensi muncul setelah integrasi halaman/admin atau data remote digunakan. Nilai URL aktual dan keterkaitannya dengan backup belum diverifikasi. Tidak ditemukan bukti lokal yang cukup untuk mengaitkannya sebagai aset tambahan dari backup.

## Catatan format, path, dan rekomendasi tujuan

1. Untuk aset dengan jalur lama `/assets/...`, rekomendasi mempertahankan path logis lama di akun baru sehingga komponen yang memakai IKImage dapat terus meminta path yang sama setelah endpoint dialihkan dalam tahap implementasi terpisah.
2. Struktur folder backup lokal tidak identik dengan struktur URL lama: contohnya backup `event/absolute/1.webp` dipetakan ke path ImageKit `/assets/img/event/absolute/1.webp`. Proses upload mendatang perlu mapping eksplisit; upload seluruh folder mentah tanpa pemetaan tidak akan membuat URL lama tersebut tersedia.
3. Navbar URL penuh `hima.webp?tr=w-100` dan URL Explore dengan `updatedAt` query dapat menunjuk ke path baru yang sama sambil mempertahankan atau menghapus query sesuai kebijakan cache/transformasi yang disetujui.
4. Untuk `kabinetEsca_jpg.png`, jangan hanya mengganti endpoint sambil mengandalkan ekstensi URL lama: source meminta `kabinetEsca.jpg`, sedangkan backup aktual PNG. Pilih satu keputusan: unggah bytes PNG dengan nama/path PNG dan perbarui URL source pada tahap implementasi berizin, atau buat versi JPG melalui proses konversi yang disetujui dan verifikasi.
5. `mainHero.webp` perlu decode penuh memakai decoder WebP yang memeriksa seluruh payload (bukan hanya header/preview) dan mencatat hasil sukses sebelum dinyatakan siap migrasi.

## Kesimpulan

Bukti source lokal kuat untuk penggunaan 18 aset sebagai kategori manifest, tetapi hasil pemetaan final mempunyai **15 VERIFIED** dan **3 NEEDS_REVIEW**. Tidak ada status `NOT_VERIFIED` pada kelompok Used. Kategori manifest tidak diubah. Sebelum batch prioritas diunggah, selesaikan decode penuh Hero, validasi kembali preview `logoHimabdi.webp`, dan sepakati pemetaan format/path file kabinet. URL baru dalam tabel merupakan rekomendasi perencanaan saja; tidak ada request ke ImageKit atau perubahan yang dilakukan.

