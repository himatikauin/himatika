# PRD — Website HIMATIKA UIN SGD Bandung

**Versi:** 1.6 (Draft) · **Tanggal:** 21 Desember 2026 · **Status:** Tahap 1, 1b, 1c, 1d, 1e, dan 1f selesai, Tahap 2 menunggu persetujuan dokumen ini

**Acuan:** `design.token.css`, `Design.md`, `index-himatika.html` (sistem desain & mock beranda), repo `himatika-website`, repo `waroeng` (pola admin), `himatika-tahap1b.zip` (skema & API yang sudah jadi)

## 1. Ringkasan

Website HIMATIKA UIN Sunan Gunung Djati Bandung saat ini berupa satu halaman statis dengan konten yang tertanam di `src/data/*.js`. Setiap perubahan (event baru, pengurus baru, tautan sosial) membutuhkan developer. Proyek ini mengubahnya menjadi situs multi-halaman bergaya *Academic-Editorial Brutalism* yang kontennya dikelola pengurus sendiri lewat panel admin berbasis Supabase.

**Satu kalimat:** Rumah digital HIMATIKA yang tegas dan mudah dikelola, tempat publik mengenal himpunan, mengikuti kegiatan, dan menjelajahi karyanya, serta tempat pengurus memperbarui semuanya tanpa menyentuh kode.

## 2. Latar Belakang & Masalah

| Masalah | Dampak |
| --- | --- |
| Konten hardcode (`event.js`, `explore.js`, `kabinet.js`, `socials.js`) | Pergantian kabinet dan tiap event baru bergantung pada satu developer. |
| Tidak ada tanggal, lokasi, atau status pada event | Pengunjung tidak bisa membedakan kegiatan mendatang dari arsip. |
| Tidak ada halaman Profil lengkap (struktur, bidang, UKB, profil jurusan) | Calon anggota dan mitra sulit memahami organisasi. |
| Gambar tersebar di ImageKit tanpa alur unggah | Pengurus tidak bisa menambah dokumentasi sendiri. |
| Dua bahasa visual berbeda (editorial minimalis di Warung, brutalis di mock beranda baru) | Identitas visual tidak konsisten. |

## 3. Tujuan & Non-Tujuan

### Tujuan

1. **G1 — Mandiri.** Pengurus non-teknis dapat menambah event, UKB, pengurus, dan konten eksplorasi sendiri.
2. **G2 — Informatif.** Pengunjung memahami HIMATIKA dan menemukan kegiatan mendatang dalam kurang dari 30 detik dari beranda.
3. **G3 — Konsisten.** Seluruh halaman memakai satu sistem desain (token + pola komponen pada `Design.md`).
4. **G4 — Aman & murah.** Berjalan di Supabase tier gratis dengan RLS ketat, tanpa server sendiri.

### Non-Tujuan (fase ini)

Portal MathLib, halaman GDMC, blog/artikel penuh, form pendaftaran internal, manajemen pengguna lewat panel, statistik pengunjung buatan sendiri, dan e-commerce Warung. Semuanya masuk backlog (bagian 14).

## 4. Pengguna & Kebutuhan

| Pengguna | Kebutuhan utama |
| --- | --- |
| **Mahasiswa Pendidikan Matematika** | Info event, cara mendaftar, dokumentasi, konten eksplorasi. |
| **Calon mahasiswa baru** | Profil jurusan, gambaran organisasi, kontak. |
| **Dosen, alumni, mitra** | Struktur & pengurus, kontak resmi, jejak program. |
| **Admin** (pengurus inti) | Kelola semua konten dan pengaturan situs. |
| **Editor** (pengurus bidang) | Kelola konten harian tanpa menyentuh pengaturan situs. |

## 5. Lingkup

**Masuk MVP:** Beranda, Profil, Acara (modal + halaman detail), Eksplorasi (UKB + konten dengan filter kategori), Kontak; panel admin untuk event, eksplorasi, UKB, bidang & pengurus, dan pengaturan situs; dua peran (admin, editor); fallback bila Supabase tidak tersedia.

**Ditunda:** MathLib, GDMC, blog PPM/artikel KP sebagai fitur penuh, form pendaftaran internal & ekspor peserta, UI manajemen pengguna, analitik pengunjung.

## 6. Arsitektur Informasi

### Situs publik

| Rute | Menu navbar | Isi |
| --- | --- | --- |
| `/` | Beranda | Hero, banner info, statistik (bento), **01 — Mengenal HIMATIKA versi ringkas** dengan tombol **Kenali Kami**, cuplikan acara mendatang, cuplikan eksplorasi terbaru, footer. Bagian 02 tidak tampil di beranda. |
| `/profil` | Profil | **01 — Mengenal HIMATIKA** (identitas, sejarah berdiri 2 Desember 1999, visi-misi) dan **02 — Meet the People** (DPH dan sembilan bidang). Anchor `#mengenal` dan `#bidang`. |
| `/profil/bidang/:slug` | – | Detail satu bidang (DPH lewat slug `dph`): profil, tanggung jawab, anggota, dan program kerja. |
| `/eksplorasi` | Eksplorasi | Grid konten dengan chip kategori dan pencarian; bagian UKB (PO, PPM, PI, PS). |
| `/eksplorasi/ukb/:kode` | – | Deskripsi dan galeri dokumentasi satu UKB. |
| `/acara` | Acara | Tab **Mendatang** dan **Dokumentasi**; kartu membuka modal ringkasan. |
| `/acara/:slug` | – | Halaman penuh detail satu acara (dibuka dari "Lihat selengkapnya"). |
| `/kontak` | Kontak | Info kontak, peta, form Hubungi Kami. Tombol **Hubungi** di navbar mengarah ke sini. |

Urutan menu tetap: **Beranda · Profil · Eksplorasi · Acara · Kontak**.

### Panel admin

| Rute | Fungsi | Peran |
| --- | --- | --- |
| `/admin/login` | Masuk dengan email + password | – |
| `/admin` | Ringkasan angka dan pintasan buat konten baru | admin, editor |
| `/admin/events` | CRUD acara, unggah poster/galeri, atur pendaftaran peserta dan volunteer | admin, editor |
| `/admin/explore` | CRUD konten eksplorasi (draft/terbit) | admin, editor |
| `/admin/ukb` | Edit deskripsi dan dokumentasi tiap UKB | admin, editor |
| `/admin/profil` | Kelola bidang, pengurus, dan program kerja | admin, editor |
| `/admin/settings` | Hero, sejarah, tanggal berdiri, visi-misi, jurusan, logo, favicon, bagan, kontak, sosial media | **admin saja** |

## 7. Kebutuhan Fungsional — Situs Publik

| ID | Kebutuhan | Prioritas |
| --- | --- | :-: |
| P-01 | Navigasi responsif dengan menu **Beranda · Profil · Eksplorasi · Acara · Kontak**; drawer `MENU ☰` pada layar < 640px, aksesibel dengan keyboard. | Wajib |
| P-02 | Hero memakai teks dari `site_settings` (headline, sub, deskripsi, label CTA, gambar). | Wajib |
| P-03 | Banner info singkat di beranda tampil hanya bila `highlight_text` terisi. | Wajib |
| P-04 | Statistik bento di beranda (bagian 01 — Mengenal HIMATIKA): **tahun perjalanan** dihitung otomatis dari tanggal berdiri (tidak disimpan, tidak perlu diperbarui), diikuti statistik yang diisi admin (mis. anggota aktif, program unggulan; maksimal 6 item, nilai maks. 12 dan label maks. 40 karakter). Tanpa statistik admin, tahun perjalanan tetap tampil; tanpa Supabase, situs memakai statistik dari `fallback.js`. Angka awal bersifat sementara (lihat "Data sementara" di bagian 15). | Wajib |
| P-05 | Acara dipisah otomatis: **mendatang** bila tanggal ≥ hari ini (WIB), selain itu **dokumentasi**. Status "upcoming" diturunkan dari tanggal, tidak disimpan. | Wajib |
| P-06 | Kartu acara memiliki nomor indeks (`PROG // 01`), tag kategori, badge status, dan tautan aksi. | Wajib |
| P-07 | Tombol **Daftar sebagai Peserta** hanya tampil pada acara mendatang dengan pendaftaran dibuka dan tautan terisi. | Wajib |
| P-08 | Modal acara berisi ringkasan (poster, judul, tema, tanggal, lokasi, cuplikan deskripsi) dengan **satu** tombol tutup `×` di pojok, tanpa tombol "Tutup detail". Menutup modal (×, Esc, klik latar) **tidak mengubah rute dan tidak menggeser scroll**: pengguna tetap di halaman induk yang sama. Tombol **Lihat selengkapnya** membuka `/acara/:slug`. | Wajib |
| P-09 | Halaman Profil mengikuti struktur P-22 sampai P-26: dua bagian bernomor, DPH dan sembilan bidang, anggota, serta program kerja. | Wajib |
| P-10 | Bagian yang datanya kosong menampilkan keadaan kosong yang rapi, bukan area blank. | Wajib |
| P-11 | Eksplorasi menampilkan konten terbit dalam grid, dan 4 UKB sebagai bagian terpisah di halaman yang sama (lihat P-18). | Wajib |
| P-12 | Form kontak mengirim lewat Web3Forms, dengan validasi, status kirim, dan perlindungan spam sederhana. | Wajib |
| P-13 | Peta lokasi (embed) dan tautan sosial media bersumber dari pengaturan. | Wajib |
| P-14 | Bila Supabase tidak tersedia, situs memakai `fallback.js` dan tetap dapat dibuka. | Wajib |
| P-15 | Judul halaman, meta description, dan favicon mengikuti pengaturan situs. | Seharusnya |
| P-16 | Halaman detail `/acara/:slug` menampilkan: poster, judul, tema (subjudul), kategori, badge status, deskripsi, tujuan, tanggal, waktu, lokasi, peserta, sorotan, kontak, dan dokumentasi (galeri + aftermovie). Bagian yang kosong **disembunyikan**. Slug tidak dikenal menampilkan halaman "Acara tidak ditemukan". | Wajib |
| P-17 | Tombol **Daftar sebagai Volunteer / Panitia** bersifat opsional dan terpisah dari tombol peserta; tampil hanya bila acara mendatang, dibuka, dan tautan terisi. Keduanya muncul di modal dan halaman detail. | Wajib |
| P-18 | Eksplorasi: chip kategori ("Semua" + satu chip per tag, bisa digeser horizontal di seluler) dan kolom pencarian, meniru pola `katalog` di waroeng. Grid desktop **4 kolom × 2 baris = 8 item**, seluler 2 kolom; sisanya lewat tombol "Muat lebih banyak". | Wajib |
| P-19 | Tombol **Hubungi** di navbar memiliki status hover dan fokus (bergeser `translate(2px, 2px)`, bayangan menyusut) seperti tombol taktil lain. | Wajib |
| P-20 | Dari halaman detail, tombol Kembali atau back browser mengembalikan ke daftar pada posisi scroll semula. | Seharusnya |
| P-21 | Beranda hanya menampilkan **versi ringkas bagian 01 — Mengenal HIMATIKA** (profil singkat, tanggal berdiri 2 Desember 1999) dengan tombol **Kenali Kami** ke `/profil`. Bagian 02 tidak tampil di beranda agar pengunjung fokus ke profil kepengurusan di halaman Profil. | Wajib |
| P-22 | `/profil` bagian **01 — Mengenal HIMATIKA**: pengantar identitas organisasi, sejarah berdiri 2 Desember 1999, dan visi-misi. | Wajib |
| P-23 | `/profil` bagian **02 — Meet the People (Kenali Setiap Bidang)**: kartu **DPH** (Ketum, Sekum, Bendum) lebih dulu, lalu **sembilan bidang**; tiap kartu bidang menampilkan logo, profil singkat, dan jumlah anggota. DPH tidak memiliki logo. | Wajib |
| P-24 | Detail bidang `/profil/bidang/:slug` (DPH lewat slug `dph`) menampilkan profil, tanggung jawab (poin), anggota dengan jabatan berurutan otomatis **Kepala → Sekretaris → Bendahara → Staff Ahli** (DPH: Ketua → Sekretaris → Bendahara Umum), dan daftar program kerja. | Wajib |
| P-25 | Program kerja tampil sebagai poin yang dapat dibuka: deskripsi, **ketercapaian**, badge status (Direncanakan / Berjalan / Terlaksana), galeri dokumentasi, dan tautan ke acara terkait bila ada. Bagian kosong disembunyikan. | Wajib |
| P-26 | Profil hanya menampilkan pengurus dan program kerja pada periode kabinet aktif; data tanpa periode dianggap berlaku untuk semua periode. | Wajib |

## 8. Kebutuhan Fungsional — Panel Admin

| ID | Kebutuhan | Prioritas |
| --- | --- | :-: |
| A-01 | Login Supabase Auth; akun yang tidak terdaftar sebagai staf langsung dikeluarkan. | Wajib |
| A-02 | Rute admin terlindungi; sesi kedaluwarsa mengarahkan ke login. | Wajib |
| A-03 | CRUD acara: judul, slug, tema (subjudul), kategori, tanggal, label tanggal, waktu, lokasi, deskripsi, tujuan (daftar), peserta, sorotan (daftar), kontak, poster, logo, galeri, aftermovie, status aktif/arsip, urutan. Slug terisi otomatis dari judul dan dapat diubah. | Wajib |
| A-04 | CRUD eksplorasi: judul, tag (kategori), thumbnail, tautan, label waktu, status draft/terbit. Kolom tag menyarankan tag yang sudah ada agar kategori tetap konsisten (huruf besar/kecil tidak dibedakan). | Wajib |
| A-05 | Edit UKB: nama, nama lama, deskripsi, sampul, galeri dokumentasi. | Wajib |
| A-06 | CRUD bidang: nama, slug, jenis (DPH atau bidang), logo, foto grup, profil, tanggung jawab (poin), urutan. DPH hanya satu. Menghapus bidang ikut menghapus program kerjanya (dengan konfirmasi); pengurusnya tidak terhapus. | Wajib |
| A-07 | Pengaturan situs hanya dapat diubah admin; editor melihat pesan jelas bila mencoba. | Wajib |
| A-08 | Unggah gambar (hanya PNG/JPG/WebP) maksimal 5 MB langsung ke ImageKit memakai izin bertanda tangan dari Edge Function, hanya untuk staf yang login dengan pratinjau; file lama otomatis dibersihkan saat diganti atau dihapus. | Wajib |
| A-09 | Konfirmasi sebelum menghapus; pesan galat berbahasa Indonesia. | Wajib |
| A-10 | Dashboard: jumlah acara (aktif, arsip, mendatang), eksplorasi (terbit, draft), UKB, bidang, pengurus, program kerja (total dan terlaksana), dan pintasan buat baru. | Wajib |
| A-11 | Tampilan admin memakai sistem desain yang sama, dapat dipakai di tablet. | Seharusnya |
| A-12 | Pendaftaran **opsional** per acara: bagian "Peserta" dan bagian "Volunteer / Panitia" masing-masing punya tautan dan saklar buka/tutup. Dikosongkan atau ditutup = tombolnya tidak tampil di situs. Membuka pendaftaran tanpa tautan ditolak dengan pesan jelas. | Wajib |
| A-13 | CRUD pengurus: nama, **jabatan yang dapat disesuaikan** (teks bebas dengan saran: Kepala Bidang, Sekretaris Bidang, Bendahara Bidang, Staff Ahli; untuk DPH: Ketua, Sekretaris, Bendahara Umum), bidang, periode, foto, urutan. | Wajib |
| A-14 | CRUD program kerja per bidang: judul, periode, status, deskripsi, **ketercapaian**, tautan ke acara (opsional), dan galeri dokumentasi. | Wajib |
| A-15 | Pengaturan Profil: tanggal berdiri, sejarah, dan visi-misi. | Wajib |
| A-16 | Pengaturan statistik beranda (P-04) di `/admin/settings`: satu statistik per baris dengan format `nilai \| label`; ditolak dengan pesan jelas bila format salah, lebih dari 6 baris, atau melewati batas panjang. Database menolak bentuk yang tidak sah walau klien lain yang menulis. | Wajib |

## 9. Peran & Hak Akses

|  | admin | editor | publik |
| --- | :-: | :-: | :-: |
| Events, Eksplorasi, UKB, Bidang, Pengurus | kelola | kelola | baca\* |
| Unggah gambar | ya | ya | – |
| Pengaturan situs | ubah | baca | baca |
| Daftar admin | via SQL | via SQL | – |

\* Publik hanya melihat event `active` dan eksplorasi `published`. Hak akses ditegakkan oleh RLS database, bukan hanya oleh antarmuka.

## 10. Model Data

Sudah diimplementasikan dan diuji di Postgres 16 (migrasi 001 dan 002).

| Tabel | Isi utama |
| --- | --- |
| `site_settings` | Satu baris: hero, sejarah, tanggal berdiri, visi-misi, profil jurusan, logo, favicon, bagan, kontak, sosial (JSON), banner info, `stats` (JSON: statistik beranda yang diisi admin; tahun perjalanan dihitung dari tanggal berdiri). |
| `events` | Metadata acara, slug, tema, tujuan, waktu, peserta, sorotan, kontak, poster, galeri, pendaftaran peserta dan volunteer (opsional), status; urutan `sort_order`. |
| `explores` | Konten eksplorasi eksternal (podcast, video, artikel). Kategori filter diturunkan dari kolom `tag`. |
| `ukb` | PO, PPM, PI (dulu PKEAK), PS. |
| `departments` | DPH (satu, sudah di-seed) dan bidang: slug, logo, foto grup, profil, tanggung jawab (poin). |
| `org_members` | Pengurus: jabatan (teks bebas), bidang, periode, foto. Menghapus bidang tidak menghapus pengurus. |
| `programs` | Program kerja per bidang: periode, status, ketercapaian, dokumentasi, tautan acara. Ikut terhapus bersama bidangnya. |
| `media_assets` | Catatan file yang diunggah admin ke ImageKit (URL dan fileId), dipakai untuk menghapus file lama. Hanya staf yang dapat mengakses. |
| `admin_users` | Allowlist staf dengan kolom `role`. |

**Gambar:** disimpan di **ImageKit**; database hanya menyimpan URL penuhnya. Upload admin: browser meminta izin berumur 5 menit ke Supabase Edge Function `imagekit` (hanya untuk staf), lalu mengunggah **langsung ke ImageKit**, dan URL beserta `fileId` dicatat di `media_assets`. Hanya PNG, JPG, dan WebP, maksimal 5 MB; file non-gambar (mis. PDF) ditunda. Kode admin hanya menghapus file yang tercatat; aset lama dan sumber eksternal tidak pernah dihapus. Private key ImageKit hanya ada di secret Edge Function, tidak pernah di browser.

**Migrasi:** 001 dan 002 sudah diuji; **003** (detail acara), **004** (struktur profil: DPH, bidang, program kerja, tanggal berdiri), dan **005** (`media_assets` untuk ImageKit) selesai dan diuji di Postgres 16. **006** (kolom `stats` beserta validasi bentuknya di database) hanya mengubah **skema**, tidak mengubah isi data. **007** (kolom `departments.photo_url` untuk foto grup) juga hanya skema. **008** (data awal) mengisi gambar bawaan dari ImageKit dan nilai sementara (statistik awal, sembilan bidang berkode), hanya bila masih kosong dan tidak pernah menimpa isian admin. Koreksi ejaan "Sekedar" → "Sekadar" dilakukan di **seed 001** (migrasi belum pernah dijalankan di Supabase remote), sehingga instalasi baru sudah benar; basis data yang sempat memakai 001 versi lama dapat menjalankan `supabase/optional/fix_spelling_sekadar.sql`. Anggota, program kerja, sejarah, dan profil jurusan sengaja tidak diisi data karangan (lihat "Data sementara" di bagian 15). 006 sampai 008 diuji dari 001 di Postgres (PGlite), termasuk dijalankan dua kali dan terhadap isian admin.

## 11. Sistem Desain

Acuan tunggal: `design.token.css` dan `Design.md` (*Academic-Editorial Brutalism*). Bila ada konflik, dokumen ini dan kedua file tersebut menang atas desain Warung sebelumnya.

### Aturan yang mengikat

1. **Palet ketat:** kanvas `#F9F5EE`, struktur/tipografi `#4A070A`, aksen `#8C0F15`; aksen vibrant #D9782B khusus penanda dan dekorasi (aturan di bawah); dilarang warna di luar token.
2. **Kontras:** teks, ikon, dan garis di atas blok maroon atau merah wajib putih `#FFFFFF`.
3. **Sudut tajam:** `border-radius: 0` untuk kartu, tombol, input, kontainer media, dan kotak statistik. Pil hanya untuk badge status dan elemen dekoratif.
4. **Grid terbuka & bayangan keras:** `border: 2px solid` maroon dan bayangan solid tanpa blur (`4/6/8px`).
5. **Keterbacaan:** body minimal 15–16px; tidak ada teks fungsional di bawah 12px.
6. **Tipografi:** Cormorant Garamond (judul, angka besar, spasi huruf `-0.05em` s.d. `-0.08em`, kata kunci dengan *italic*) dan Poppins (UI, paragraf, formulir).
7. **Visual:** fotografi dokumentasi nyata atau simbol matematika (Σ, π, ∞) di atas latar *coordinate grid*; tanpa ilustrasi kartun.

**Aksen vibrant `#D9782B`** adalah sorotan hemat: maksimal satu titik fokus per layar. Kontrasnya sudah dihitung, sehingga pemakaiannya dibatasi:

| Pemakaian | Kontras | Aturan |
| --- | :-: | --- |
| Teks atau ikon aksen di atas maroon `#4A070A` | 5,03:1 | Boleh |
| Teks maroon atau `#1F1918` di atas blok aksen | 5,03:1 / 5,51:1 | Wajib untuk teks di blok aksen |
| Teks putih di atas blok aksen | 3,15:1 | **Dilarang** (tidak lolos) |
| Aksen sebagai teks, tautan, atau garis tipis di atas krem, surface, muted | 2,7–3,1:1 | **Dilarang** (tidak lolos) |
| Aksen berdampingan langsung dengan merah `#8C0F15` | 3,04:1 | Pisahkan dengan border maroon |

Boleh untuk bentuk dan blok dekoratif besar, angka atau indeks besar (bold ≥ 24px), serta garis penekan ≥ 4px. Tombol utama tetap merah `#8C0F15`; aksen bukan warna status fungsional.

### Pola komponen

Tombol taktil (bergeser `translate(2px, 2px)` saat hover), bento stats, kartu editorial dengan nomor indeks dan tag kategori, eyebrow label bernomor (`01 / TENTANG KAMI`), modal detail, dan drawer navigasi mobile.

### Pemetaan badge status

| Kondisi | Badge | Token |
| --- | --- | --- |
| Pendaftaran dibuka | **DIBUKA** | `status-active` |
| Event mendatang | **MENDATANG** | `status-upcoming` |
| Dokumentasi | **ARSIP** | `status-archive` |

### Implementasi

Repo memakai Tailwind CSS v4 (`@tailwindcss/vite`). Token dipindahkan ke `src/index.css` dan dipetakan lewat blok `@theme`; bayangan `brutal-sm/md/lg` didefinisikan sebagai utility. `tailwind.config.js` hanya dibuat bila diperlukan.

## 12. Kebutuhan Non-Fungsional

| Aspek | Target (usulan) |
| --- | --- |
| **Performa** | Lighthouse Performance ≥ 90 di seluler; LCP < 2,5 detik pada jaringan 4G; gambar `webp` dengan `loading="lazy"` kecuali hero. |
| **Aksesibilitas** | Lighthouse Accessibility ≥ 95; kontras teks ≥ 4,5:1; fokus keyboard terlihat; `aria` pada drawer dan modal; `alt` pada gambar bermakna. |
| **Responsif** | Desktop, tablet, dan seluler; breakpoint utama 640px dan 900px; tanpa scroll horizontal. |
| **Keamanan** | RLS pada semua tabel dan bucket; hanya kunci anon di frontend; URL tersimpan dibatasi http(s); tautan eksternal memakai `rel="noopener noreferrer"`; tanpa HTML mentah dari database. |
| **Ketahanan** | Fallback otomatis; galat jaringan tidak menghasilkan halaman kosong. |
| **SEO** | Judul dan deskripsi per halaman, Open Graph dasar, rute bersih dengan aturan rewrite SPA di hosting. |
| **Bahasa** | Bahasa Indonesia; ejaan baku (mis. "sekadar"). |

## 13. Arsitektur Teknis

| Lapisan | Pilihan |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS v4, `react-router-dom` |
| Data & auth | Supabase (Postgres, Auth, Edge Functions) lewat `@supabase/supabase-js` |
| Gambar | ImageKit (akun baru). Upload langsung dari browser dengan izin bertanda tangan dari Edge Function `imagekit`; tanpa SDK ImageKit di frontend, gambar ditampilkan dengan `<img>` dan parameter transformasi URL |
| Akses data | `src/lib/himatikaApi.js` sebagai pintu tunggal; modul per domain di `src/lib/api/` |
| Form kontak | Web3Forms (sudah berjalan) |
| Pengujian | Postgres 16 untuk migrasi dan RLS; `node --test` untuk logika Edge Function; bundling dan uji logika lewat klien tiruan |

## 14. Rencana Rilis

| Tahap | Isi | Status |
| --- | --- | :-: |
| 1 | Skema 001, `supabase.js`, `auth.js`, API awal, fallback | Selesai |
| 1b | Migrasi 002 (peran, profil, UKB, pendaftaran), API per domain | Selesai |
| 1c | Migrasi 003 (detail acara, volunteer, slug), helper detail acara dan kategori Eksplorasi | Selesai |
| 1d | Migrasi 004 (struktur Profil: DPH, bidang, program kerja) dan API-nya | Selesai |
| 1e | Migrasi 005 (`media_assets`), Edge Function ImageKit, dan SQL opsional pemulihan gambar | Selesai (deploy Edge Function dijalankan pengurus) |
| 1f | Migrasi 006 (kolom `stats`), 007 (foto grup bidang), 008 (data awal: gambar ImageKit dan data sementara), koreksi ejaan di seed 001, komponen statistik di beranda, endpoint ImageKit terpusat | Selesai |
| 2a | Token `@theme`, Navbar baru, Footer, Beranda (dengan 01 ringkas). Statistik (P-04) sudah tampil di beranda satu halaman saat ini dan dipindahkan ke beranda baru. | Menunggu PRD |
| 2b | Profil (01 + 02 + detail bidang), Acara (modal + `/acara/:slug`), Eksplorasi (filter + grid), Kontak | Direncanakan |
| 3 | Routing, login, dashboard, seluruh CRUD admin | Direncanakan |
| 4 | QA aksesibilitas & performa, konfigurasi hosting, serah terima dan panduan admin | Direncanakan |

**Backlog:** MathLib, GDMC, blog PPM dan artikel KP, pendaftaran internal dengan ekspor peserta, UI manajemen pengguna, analitik (Umami/Plausible), modul Warung HIMATIKA sebagai sub-kanal.

## 15. Keputusan Terbuka & Temuan dari Dokumen Acuan

| # | Temuan / pertanyaan | Usulan |
| --- | --- | --- |
| 1 | Ada dua bahasa visual: Warung (minimalis, teks 8–11px, garis tipis) dan master brutalis. Teks kecil Warung melanggar aturan minimal 12px. | Master brutalis dipakai untuk seluruh situs; Warung menyesuaikan saat menjadi sub-modul. |
| 2 | Desain beranda menampilkan statistik (27+ tahun, 50+ anggota aktif, 5 program unggulan). Catatan: mock `index-himatika.html` menampilkan sel kedua "9 Bidang organisasi", bukan "anggota aktif". | **Terselesaikan sebagian.** Kolom `stats` (migrasi 006) sudah ada; tahun perjalanan dihitung dari tanggal berdiri 2 Desember 1999. Angka sementara 50+ anggota aktif dan 5 program unggulan diisi migrasi 008 sampai pengurus mengonfirmasi; pengurus juga memutuskan apakah "Bidang organisasi" ikut ditampilkan. Semuanya diubah lewat admin tanpa kode. |
| 3 | Alamat berbeda: data lama menulis Gd. Student Center Lt. 3, Kampus 1, Cibiru; mock desain menulis Jl. Cimencrang, Panyileukan. | Pengurus menentukan alamat resmi; tersimpan di pengaturan. |
| 4 | Teks lama menulis "Sekedar", desain baru menulis "sekadar". | **Selesai.** Seed 001, `fallback.js`, dan `Hero.jsx` sudah memakai "sekadar". Skrip opsional `fix_spelling_sekadar.sql` hanya untuk basis data yang sudah terlanjur memakai seed lama. |
| 5 | Desain beranda satu halaman dengan jangkar; kebutuhan awal multi-halaman. | Beranda tetap satu halaman berisi cuplikan; halaman lain berdiri sendiri lewat router. |
| 6 | Desain menyebut bagian "Jejak Prestasi & Kontribusi" dan 5 program unggulan; belum ada sumber datanya. | Memakai acara unggulan (ditandai khusus) atau program kerja berstatus terlaksana; atau ditunda. Perlu keputusan pengurus. |
| 7 | Nama lengkap UKB PS belum diketahui (sementara "PS"). | Pengurus mengisi lewat panel. |
| 8 | Nama kabinet saat ini diisi "Ascensia" (sesuai `Design.md`; 2025 = Escalogia). | Dikonfirmasi. |
| 9 | Acara lama belum bertanggal sehingga semuanya tampil sebagai dokumentasi. | Pengurus melengkapi tanggal lewat admin. |
| 10 | Konten bidang, pengurus, sejarah, dan profil jurusan belum ada. | Pengurus menyiapkan; situs menampilkan keadaan kosong sampai terisi. |
| 11 | Ukuran grid Eksplorasi "8x2" bisa berarti 4 kolom × 2 baris (8 item) atau 8 kolom × 2 baris (16 item). | Dipakai **4 × 2 = 8 item** per tampilan di desktop, sisanya lewat "Muat lebih banyak". Ukuran diubah lewat satu konstanta. |
| 12 | Nama menu "Acara" atau "Agenda". | Dipakai **Acara**, selaras dengan rute `/acara`; mudah diganti. |
| 13 | Menu baru tidak lagi memuat "Insight Corner", padahal UKB tadinya ada di sana. | UKB menjadi bagian di halaman `/eksplorasi`. |
| 14 | Pendaftaran volunteer dan panitia digabung. | Satu tombol "Volunteer / Panitia" dengan satu tautan; dipisah bila dibutuhkan dua formulir. |
| 15 | "Status: upcoming" pada model acara. | Diturunkan dari tanggal, bukan kolom tersimpan, agar tidak perlu diperbarui manual. |
| 16 | Dokumentasi acara hanya foto dan aftermovie (satu tautan video). | Daftar video lebih dari satu ditunda. |
| 17 | Nama lengkap **sembilan bidang**, anggota, dan tanggung jawabnya belum ada (logo dan foto grup tiap bidang sudah diunggah ke ImageKit). | Sembilan bidang diisi penampung "[Sementara] Bidang KP" sampai "PS" (migrasi 008), lengkap dengan logo dan foto grup yang sudah diunggah, agar Profil bisa ditinjau; pengurus mengganti nama, logo, dan profilnya lewat admin. Anggota dan tanggung jawab tidak diisi karangan. Mohon daftar nama bidang agar urutan awal benar. |
| 18 | "Landing hanya menampilkan 01": seluruh bagian 01 atau ringkasannya? | Beranda memuat **ringkasan** 01 (profil singkat, tanggal berdiri); sejarah lengkap dan visi-misi di `/profil`. Mudah diganti. |
| 19 | Hubungan UKB (PO, PPM, PI, PS) dengan sembilan bidang belum jelas. | Belum dihubungkan; UKB berdiri sendiri di Eksplorasi. Bila tiap UKB milik satu bidang, relasi ditambahkan. |
| 20 | Program kerja tersimpan per periode; periode lama tidak tampil di Profil. | Data lama tetap tersimpan di database; halaman arsip periode ditunda. |

**Data sementara (placeholder):**

Selama pengurus belum memutuskan, situs boleh memakai nilai sementara supaya tampilan dan alurnya dapat ditinjau. Aturannya:

- Setiap nilai sementara tetap **dikelola admin** lewat panel dan dapat diganti kapan saja tanpa mengubah kode.
- Nilai sementara hanya **mengisi yang masih kosong** dan tidak pernah menimpa isian admin (migrasi 008).
- Tidak ada data karangan tentang orang (pengurus), program kerja, sejarah, atau profil jurusan; bagian itu dibiarkan kosong dan tampil sebagai keadaan kosong (P-10).
- Semua nilai di tabel ini harus **diganti atau dikonfirmasi pengurus sebelum rilis** (kriteria penerimaan nomor 19).

| Data | Nilai sementara | Sumber | Diganti lewat | Penentu |
| --- | --- | --- | --- | --- |
| Statistik "Anggota aktif" | 50+ | Desain beranda (#2) | Admin → Pengaturan situs → Statistik beranda | Pengurus inti |
| Statistik "Program unggulan" | 5 | Desain beranda (#2, #6) | Admin → Pengaturan situs → Statistik beranda | Pengurus inti |
| Sembilan bidang | "[Sementara] Bidang KP", PAO, PI, PKEAK, PKW, PM, PO, PPM, PS (kode dari folder logo; logo dan foto grup sudah asli) | Folder ImageKit `assets/bidang` (#17) | Admin → Profil → Bidang | Pengurus inti |
| Alamat sekretariat | Gd. Student Center Lt. 3, Kampus 1, Cibiru (data lama di seed) | Data lama (#3) | Admin → Pengaturan situs → Alamat | Pengurus inti |
| Nama lengkap UKB PS | "PS" | Data lama (#7) | Admin → UKB | Pengurus UKB |
| Tanggal acara lama | Kosong, sehingga masuk Dokumentasi | Data lama (#9) | Admin → Acara | Pengurus |

**Keputusan penyimpanan gambar (ImageKit):**

- Akun ImageKit lama dilepas dan asetnya **tidak dipindahkan**. Akun resmi sekarang `sp33ajhm6`, dan pengurus sudah mengunggah 73 file dengan struktur folder `assets/{bidang,brand,event,other}` (daftar dan pemakaiannya di `docs/IMAGEKIT_ASSETS.md`, pemeriksaan dengan `scripts/verify-imagekit-assets.mjs`). Migrasi 008 mengisi gambar bawaan dari struktur itu bila masih kosong; gambar lain diunggah lewat panel admin. Endpoint tampilan terpusat di `src/lib/imagekit.js`; private key hanya ada sebagai secret Edge Function dan tidak pernah di kode, `.env`, atau dokumen.
- Akun baru dibuat dengan **email bersama himpunan** dan kredensialnya disimpan di pengelola kata sandi yang diwariskan antar kabinet, agar kejadian akun terlupa tidak berulang.
- Upload admin hanya untuk **gambar** (PNG, JPG, WebP). Dukungan PDF dan file lain ditunda dan hanya memerlukan perubahan daftar tipe yang diizinkan.
- Sebagian thumbnail Eksplorasi berasal dari situs berita yang di-*hotlink* dan bisa putus kapan saja; mengunggah ulang ke ImageKit melalui admin adalah solusinya.

## 16. Risiko

| Risiko | Mitigasi |
| --- | --- |
| Konten tidak terisi sehingga halaman terlihat kosong | Keadaan kosong yang dirancang, serta daftar konten wajib untuk serah terima. |
| Kredensial admin bocor | Hanya kunci anon di frontend, RLS ketat, kata sandi kuat, akun dibuat manual. |
| **Akun ImageKit hilang atau kredensial terlupa** (sudah terjadi pada akun lama) | Akun dengan email bersama himpunan, kredensial di pengelola kata sandi yang diwariskan, dan salinan cadangan aset disimpan pengurus di luar ImageKit. |
| Private key ImageKit bocor | Hanya ada di secret Edge Function, tidak di frontend atau repo; dirotasi di dashboard ImageKit bila dicurigai bocor. |
| Batas paket gratis Supabase dan ImageKit | Gambar dibatasi 5 MB dan format WebP dianjurkan; volume himpunan kecil. Periksa batas terbaru di halaman harga masing-masing sebelum rilis. |
| Pergantian kabinet memutus pengetahuan | Panduan admin singkat dan README Supabase disertakan. |
| File yatim di ImageKit | Pencatatan di `media_assets` dan pembersihan otomatis saat simpan atau hapus; bila pencatatan gagal setelah upload, file tidak terhapus otomatis sehingga perlu tinjauan berkala di dashboard ImageKit. |

## 17. Kriteria Penerimaan MVP

1. Seluruh 5 halaman publik tampil benar di desktop dan seluler, memakai token desain dan sudut tajam.
2. Admin dapat membuat acara baru bertanggal depan dengan pendaftaran dibuka, dan acara itu muncul di **Mendatang** beserta tombol **Daftar** tanpa mengubah kode.
3. Setelah tanggal lewat, acara otomatis berpindah ke **Dokumentasi**.
4. Editor tidak dapat mengubah pengaturan situs; publik tidak dapat menulis apa pun.
5. Mematikan koneksi Supabase tetap menampilkan situs dari fallback.
6. Lighthouse Accessibility ≥ 95 dan Performance ≥ 90 pada beranda (seluler).
7. Menutup modal acara dengan × atau Esc membuat pengguna tetap di halaman yang sama pada posisi scroll yang sama; tidak ada tombol "Tutup detail".
8. "Lihat selengkapnya" membuka `/acara/:slug` yang hanya menampilkan bagian terisi; tombol Kembali mengembalikan ke daftar.
9. Tombol peserta dan volunteer tampil terpisah dan hanya bila dibuka dengan tautan terisi; acara tanpa keduanya tidak menampilkan tombol apa pun.
10. Di Eksplorasi, memilih chip kategori atau mengetik pencarian menyaring grid secara langsung; grid desktop 4 × 2, seluler 2 kolom, dan sisa konten muncul lewat "Muat lebih banyak".
11. Menu navbar berurutan Beranda, Profil, Eksplorasi, Acara, Kontak, dan tombol Hubungi menunjukkan perubahan saat hover dan fokus keyboard.
12. Beranda hanya memuat ringkasan "01 — Mengenal HIMATIKA" dengan tombol **Kenali Kami**; tidak ada bagian 02 di beranda.
13. `/profil` memuat bagian 01 lalu 02; DPH tampil lebih dulu, kemudian bidang; di setiap bidang jabatan berurutan Kepala → Sekretaris → Bendahara → Staff Ahli tanpa pengurutan manual.
14. Admin dapat menambah bidang berlogo, anggota, dan program kerja berdokumentasi serta ketercapaian, dan semuanya muncul di detail bidang tanpa mengubah kode.
15. Admin dapat mengunggah gambar PNG, JPG, atau WebP dan gambar tampil dari ImageKit; mengganti atau menghapus gambar membersihkan file lamanya di ImageKit, kecuali aset lama yang tidak tercatat.
16. Berkas selain PNG, JPG, atau WebP, serta gambar di atas 5 MB, ditolak dengan pesan jelas; pengguna yang bukan staf tidak dapat meminta izin upload.
17. Tidak ada private key atau variabel ImageKit di kode frontend maupun `.env`; bagian yang belum punya gambar menampilkan placeholder, bukan gambar rusak.
18. Beranda menampilkan tahun perjalanan (dihitung otomatis dari tanggal berdiri) beserta statistik yang diisi admin; mengubah, menambah, atau mengosongkan statistik di admin langsung tampil tanpa mengubah kode, dan bentuk yang tidak sah ditolak oleh admin maupun database.
19. Sebelum rilis, setiap nilai pada tabel "Data sementara" (bagian 15) sudah diganti atau dikonfirmasi pengurus; tidak ada teks "[Sementara]" yang tampil di situs publik.

---

*Dokumen ini hidup: perbarui bagian 14 dan 15 setiap kali ada keputusan atau tahap selesai.*
