# CLAUDE.md — HIMATIKA Website

Website resmi HIMATIKA UIN Sunan Gunung Djati Bandung (Himpunan Mahasiswa Pendidikan Matematika) dengan panel admin untuk mengelola kontennya. Bahasa antarmuka dan komentar kode: **Bahasa Indonesia**. Nama variabel/fungsi: Inggris.

## Sumber kebenaran (baca sebelum mengerjakan tugas apa pun)

| File | Isi | Bila bertentangan |
|---|---|---|
| `docs/PRD.md` | Apa yang dibangun, rute, kebutuhan (P-xx, A-xx), kriteria penerimaan | Menang atas semua kecuali desain |
| `docs/Design.md` + `docs/design.token.css` (sudah memuat `--color-accent`) | Aturan visual dan token (Academic-Editorial Brutalism) | Menang untuk urusan tampilan |
| `docs/index-himatika.html` | Mock visual beranda; acuan komposisi, bukan kode untuk disalin mentah | Ikuti Design.md bila beda |
| `supabase/migrations/*.sql` + `supabase/README.md` | Skema, RLS, storage, setup | Skema adalah fakta; jangan menebak kolom |
| `docs/reference/waroeng/` | Pola admin (baca saja) | Hanya referensi pola |

Desain Warung lama (minimalis, teks 8–11px) **sudah tidak berlaku**.

## Stack & perintah

React 19 · Vite · **Tailwind CSS v4** (`@tailwindcss/vite`) · `react-router-dom` · Supabase (`@supabase/supabase-js`) · framer-motion · **ImageKit** (semua gambar; upload admin lewat Supabase Edge Function).

```bash
npm install
npm run dev       # server pengembangan
npm run build     # wajib lolos sebelum tugas dianggap selesai
npm run lint      # wajib bersih pada berkas yang Anda ubah
npm run preview
```

Belum ada test runner. Jangan menambahkan framework test tanpa diminta; verifikasi lewat `build`, `lint`, dan uji logika murni dengan skrip kecil bila perlu.

## Struktur

```
src/
  components/        komponen publik (Navbar, Hero, Profile, Event*, Explore*, Contact, Footer)
  pages/             halaman rute publik
  pages/admin/       Dashboard, Events, Explore, Ukb, Profil, Settings, Login
  layouts/           PublicLayout, AdminLayout
  routes/            AdminRoute (pelindung rute)
  lib/
    supabase.js      klien (null bila .env kosong)
    auth.js          login, sesi, peran
    himatikaApi.js   PINTU TUNGGAL akses data
    api/             modul per domain: events, explores, ukb, organization, settings, dashboard, shared
  data/fallback.js   data cadangan; data/event.js dst. dihapus setelah halaman publik pindah ke API
supabase/migrations/ skema SQL berurutan (001–005)
supabase/functions/imagekit/  Edge Function penanda-tangan upload & penghapus file ImageKit (Deno)
supabase/optional/    SQL opsional (memulihkan gambar acara bawaan dari cadangan)
```

## Aturan desain (keras — dari Design.md)

- **Hanya warna dari token.** Dilarang hex/warna baru. Kanvas `--color-bg-base`, struktur/tipografi `--color-primary-deep`, aksen `--color-primary`.
- Teks, ikon, dan garis di atas blok maroon/merah **wajib putih `#FFFFFF`**.
- **Aksen vibrant `--color-accent` (`#D9782B`)** hanya untuk penanda dan dekorasi, maksimal satu titik fokus per layar. Boleh: bentuk/blok dekoratif besar, angka/indeks besar (≥24px bold), garis ≥4px, serta teks/ikon **di atas maroon** (5,03:1). Teks di atas blok aksen **wajib `--color-primary-deep`** atau `--color-text-primary`, **bukan putih** (3,15:1). **Dilarang** sebagai teks, tautan, atau garis tipis di atas krem/surface/muted (2,7–3,1:1), sebagai warna tombol utama, atau menempel langsung ke `--color-primary` tanpa border maroon. Di Tailwind v4 daftarkan sebagai `--color-accent` di `@theme`.
- **`border-radius: 0`** untuk kartu, tombol, input, media, kotak statistik. Pil (`--radius-pill`) hanya untuk badge status dan dekorasi lingkaran.
- Kartu/tombol memakai `border: 2px solid` maroon + **bayangan solid tanpa blur** (`brutal-sm/md/lg`). Tombol bergeser `translate(2px, 2px)` saat hover.
- Body teks **≥ 15px**; tidak ada teks fungsional di bawah **12px**.
- Judul: Cormorant Garamond, spasi huruf `-0.05em` s.d. `-0.08em`, kata kunci dengan *italic*. UI/paragraf: Poppins.
- Kartu editorial wajib punya **nomor indeks** (`PROG // 01`), tag kategori, dan tautan aksi. Section memakai eyebrow bernomor (`01 / TENTANG KAMI`).
- Visual: foto dokumentasi nyata atau simbol matematika (Σ π ∞) di atas latar grid koordinat. **Tanpa ilustrasi kartun.**
- Token dipindah ke `src/index.css` lewat blok **`@theme`** (Tailwind v4). Jangan membuat `tailwind.config.js` kecuali ada alasan yang saya setujui.
- Badge status: **DIBUKA** = `status-active`, **MENDATANG** = `status-upcoming`, **ARSIP** = `status-archive`.
- Responsif: breakpoint 640px dan 900px; drawer `MENU ☰` di bawah 640px; tidak boleh ada scroll horizontal.
- Aksesibilitas: fokus keyboard terlihat, `aria` untuk drawer dan modal (Esc menutup, fokus terkunci), `alt` bermakna.

## Keputusan UI yang sudah final

- **Menu navbar (urutan tetap):** `Beranda` · `Profil` · `Eksplorasi` · `Acara` · `Kontak`. Rute: `/`, `/profil`, `/eksplorasi`, `/acara`, `/kontak`. Jangan memakai nama lama (Kegiatan, Insight Corner).
- **Tombol "Hubungi"** di navbar memakai pola tombol taktil (bergeser `translate(2px, 2px)` + bayangan menyusut saat hover/fokus), sama seperti tombol lain.
- **Modal acara** (daftar `/acara` dan beranda): hanya ada **satu** tombol tutup `×` di pojok. Menutup modal **tidak mengubah rute dan tidak menggeser scroll**; pengguna tetap di halaman induk yang sama (modal dikontrol state, kunci scroll `body` dipulihkan persis). Esc dan klik latar juga menutup. Tidak ada tombol "Tutup detail".
- Tombol **"Lihat selengkapnya"** di modal membuka halaman penuh **`/acara/:slug`** (bukan modal lagi). Tombol Kembali/browser back mengembalikan ke daftar pada posisi scroll semula.
- **Halaman detail acara** menampilkan: poster, judul + tema (subjudul), kategori, badge status (diturunkan dari tanggal, bukan disimpan), deskripsi, tujuan, tanggal/waktu/lokasi, peserta, sorotan, kontak, dokumentasi (galeri + aftermovie).
- Tombol **"Daftar sebagai Peserta"** (`canRegister`) dan **"Daftar sebagai Volunteer / Panitia"** (`canVolunteer`) bersifat **opsional dan independen**: tampil hanya bila acara mendatang, pendaftarannya dibuka, dan URL terisi. Bagian yang kosong (tujuan, sorotan, peserta, kontak, dokumentasi) **disembunyikan**, bukan ditampilkan kosong.
- **Eksplorasi:** chip kategori seperti `katalog` di waroeng (chip "Semua" + satu chip per `tag`, bisa digeser horizontal di seluler) ditambah kolom pencarian. Filter di sisi klien lewat `exploreCategories` dan `filterExplores`. Grid desktop **`EXPLORE_GRID`** (4 kolom × 2 baris = 8 item), 2 kolom di seluler; sisanya lewat tombol "Muat lebih banyak". Ubah ukuran grid hanya lewat konstanta itu. Gaya chip/kartu mengikuti desain brutalis (sudut tajam, border 2px), bukan pil waroeng.
- **Profil memiliki dua bagian bernomor** pada `/profil` (anchor `#mengenal` dan `#bidang`):
  - **`01 — Mengenal HIMATIKA`**: profil singkat, sejarah (berdiri **2 Desember 1999**, dari `foundedDate`), dan visi-misi.
  - **`02 — Meet the People`**: kartu DPH (Ketum, Sekum, Bendum) lalu **sembilan bidang** (logo, profil, tanggung jawab, anggota, program kerja). Susun datanya dengan `buildProfile(departments, members, programs, cabinetPeriod)`; jangan mengurutkan jabatan di komponen.
  - **Beranda hanya menampilkan versi ringkas bagian 01** (profil singkat dan tanggal berdiri) dengan tombol **"Kenali Kami"** ke `/profil`. Bagian 02 **tidak** tampil di beranda.
  - Detail bidang di `/profil/bidang/:slug` (DPH juga lewat slug `dph`): profil, tanggung jawab, anggota berurutan (Kepala → Sekretaris → Bendahara → Staff Ahli), dan daftar program kerja.
  - **Program kerja** tampil sebagai poin yang dapat dibuka: deskripsi, **ketercapaian** (`achievement`), badge status (`PROGRAM_STATUS_LABELS`), galeri dokumentasi, dan tautan ke acara bila `eventId` terisi. Bagian yang kosong disembunyikan.
  - Jabatan adalah teks bebas; admin diberi saran dari `POSITION_PRESETS`. **Jangan mengarang** nama bidang, anggota, atau tanggung jawab: bila kosong tampilkan keadaan kosong.
- UKB (PO, PPM, PI, PS) tampil sebagai bagian di halaman `/eksplorasi` dan detailnya di `/eksplorasi/ukb/:kode`.

## Aturan data & Supabase

- **Semua akses data lewat `src/lib/himatikaApi.js`.** Komponen tidak boleh memanggil `supabase` langsung.
- Objek aplikasi **camelCase**, kolom database **snake_case**; konversi hanya di mapper modul `api/*`.
- Urutan tampil memakai `sort_order` **ascending**.
- Event "mendatang" = `eventDate >= hari ini (WIB)`; selain itu dokumentasi. Gunakan `groupEvents`, `isUpcoming`, `canRegister`, `canVolunteer`; **jangan** menulis ulang logika tanggal di komponen.
- Situs publik harus tetap hidup tanpa Supabase: `fetchSiteContent()` jatuh ke `data/fallback.js`. Setiap field baru di `site_settings` ikut ditambahkan ke `fallback.js`.
- Bagian yang datanya kosong menampilkan **keadaan kosong yang dirancang**, bukan area blank atau error.
- Perubahan skema = **berkas migrasi baru** (`003_...`, dst.), idempotent (`if not exists`, `drop policy if exists`). Jangan mengedit migrasi 001–005 yang sudah dijalankan.
- Setiap tabel baru wajib RLS: publik hanya `select` konten yang boleh tampil; tulis hanya via `is_himatika_admin()` (staf) atau `is_himatika_full_admin()` (khusus admin, mis. pengaturan situs).
- **Gambar hanya PNG/JPG/WebP, maks 5 MB, lewat ImageKit.** Admin selalu memakai `uploadImage(file, folder)`: browser meminta izin berumur 5 menit ke Edge Function `imagekit`, mengunggah **langsung ke ImageKit**, lalu URL + `fileId` dicatat di tabel `media_assets`. Kolom gambar di tabel lain tetap menyimpan **URL penuh**. Jangan mengunggah ke Supabase Storage (bucket `himatika-media` sudah tidak dipakai) dan jangan membuat jalur upload lain.
- File lama dibersihkan lewat `cleanupUnused` / `removeMediaFiles`, yang **hanya** menghapus file yang tercatat di `media_assets`. Aset lama dan sumber eksternal (YouTube, situs berita) tidak pernah dihapus.
- **Menampilkan gambar:** pakai `<img>` biasa dengan `loading="lazy"` (kecuali hero), `width`/`height` atau `aspect-ratio`, dan parameter transformasi URL ImageKit, mis. `?tr=w-600,f-auto`. **Jangan** memakai `imagekitio-react` atau `@imagekit/react` pada kode baru; kedua paket dihapus dari `package.json` setelah komponen lama dirombak di Tahap 2.
- Alamat akun ImageKit **tidak boleh ditulis di kode**; alamat hanya ada di URL yang tersimpan di database.
- **Seed tidak membawa gambar** (poster, logo, galeri, hero, dan logo kabinet bisa kosong). Komponen **wajib** menampilkan placeholder (latar grid koordinat + simbol Σ π ∞ sesuai Design.md) bila URL gambar kosong, bukan `<img>` rusak. Jangan menautkan ke akun ImageKit lama mana pun.

## Keamanan (tidak boleh dilanggar)

- Frontend hanya memakai kunci **anon/publishable**. **Jangan pernah** memakai atau menulis `service_role` di repo mana pun.
- **Private key ImageKit hanya boleh ada di secret Edge Function** (`IMAGEKIT_PRIVATE_KEY`). Tidak ada variabel ImageKit di `.env` frontend, kode, README berisi nilai asli, atau log. Public key juga dikirim dari fungsi, bukan dari `.env`.
- Logika Edge Function ada di `handler.ts` dan harus tetap teruji: `node --test supabase/functions/imagekit/handler.test.mjs` (Node ≥ 22.18). Ubah perilaku fungsi = ubah tesnya.
- `.env` tidak boleh dikomit. **Tindakan pertama:** pastikan `.gitignore` memuat `.env` dan `.env.*` (kecuali `.env.example`); saat ini belum ada.
- Tolak URL selain `http(s)` (gunakan `cleanUrl`). Tautan eksternal memakai `target="_blank" rel="noopener noreferrer"`.
- Dilarang `dangerouslySetInnerHTML`, `innerHTML`, dan `eval` untuk konten dari database.
- Hak akses ditegakkan RLS; pengecekan peran di UI hanya kenyamanan, bukan keamanan.
- Kunci Web3Forms di `Contact.jsx` boleh publik, tetapi pindahkan ke `.env` (`VITE_WEB3FORMS_KEY`).

## Cara kerja

1. **Satu tahap per sesi** (lihat PRD bagian 14). Jangan mengerjakan tahap lain, jangan menambah fitur di luar PRD (MathLib, GDMC, blog, pendaftaran internal, manajemen pengguna sudah **ditunda**).
2. **Tulis rencana dulu** (berkas yang akan diubah/dibuat, urutan, risiko), lalu **tunggu persetujuan** sebelum mengubah kode.
3. Bila ada keputusan terbuka di PRD bagian 15 yang memengaruhi tugas (angka statistik, alamat resmi, jejak prestasi, nama UKB PS, ukuran grid Eksplorasi, nama sembilan bidang), **tanyakan; jangan menebak atau mengarang data organisasi** (nama pengurus, angka, sejarah).
4. Perubahan kecil dan terfokus; jangan merombak berkas yang tidak terkait. Pertahankan gaya kode yang ada (fungsional, komponen kecil, tanpa TypeScript kecuali diminta).
5. Satu komit per langkah logis dengan pesan jelas (`feat:`, `fix:`, `chore:`, `docs:`). Kerjakan di branch fitur, bukan `main`.
6. Jangan menambah dependensi baru tanpa alasan tertulis; utamakan yang sudah ada. Dependensi yang diizinkan untuk proyek ini: `@supabase/supabase-js`, `react-router-dom`. Tidak ada SDK ImageKit di frontend.

## Definisi selesai

Sebuah tugas selesai bila:

- [ ] `npm run build` lolos dan `npm run lint` bersih pada berkas yang diubah.
- [ ] Kebutuhan PRD yang disebut dalam tugas (mis. P-01…P-04) terpenuhi dan dapat didemonstrasikan.
- [ ] Tampil benar di lebar ±360px, 768px, dan ≥1240px tanpa scroll horizontal.
- [ ] Hanya token desain yang dipakai; tidak ada sudut membulat atau teks <12px yang baru.
- [ ] Situs publik tetap berfungsi dengan `.env` kosong (mode fallback).
- [ ] Tidak ada rahasia, `console.log` sisa, atau kode mati yang ditambahkan.
- [ ] Laporan akhir menyebut: apa yang diubah, apa yang diuji dan hasilnya, apa yang **tidak** diuji, serta hal yang perlu keputusan saya.

## Hal yang tidak bisa Anda lakukan (saya yang mengerjakan)

Membuat project Supabase dan akun ImageKit, menjalankan migrasi di SQL Editor, mengatur secret dan men-deploy Edge Function (`supabase secrets set …`, `supabase functions deploy imagekit`), membuat akun admin dan mendaftarkannya ke `admin_users`, serta mengisi konten organisasi (sejarah, pengurus, profil jurusan). Bila tugas membutuhkannya, tulis langkahnya untuk saya dan lanjutkan dengan data fallback.

## Urutan tahap (ringkas)

1c migrasi 003 (detail acara) dan 004 (struktur profil: bidang, program kerja) **selesai** → 1e migrasi 005 (`media_assets`) + Edge Function ImageKit **selesai** → 1f migrasi 006 (statistik beranda, koreksi "sekadar") → 2a token `@theme` + Navbar + Footer + Beranda → 2b Profil (01 + 02, detail bidang), Acara (+ modal + `/acara/:slug`), Eksplorasi (+ filter), Kontak → 3a routing + login + dashboard + CRUD event/eksplorasi → 3b UKB, bidang & pengurus, pengaturan → 4 QA aksesibilitas/performa + hosting (aturan rewrite SPA) + panduan admin.
