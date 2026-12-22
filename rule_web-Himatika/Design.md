# HIMATIKA UIN SGD BANDUNG — WEB DESIGN SYSTEM & AI GUIDE

## 1. Identitas & Konsep Estetika
* **Cakupan Sistem:** Website Utama Organisasi HIMATIKA UIN Sunan Gunung Djati Bandung (Profil Himpunan, Program Kerja, Publikasi Intelektual, Aspirasi Anggota, serta sub-kanal seperti *Warung HIMATIKA* sebagai salah satu modul/contoh turunan).
* **Style:** Academic-Editorial Brutalism (Swiss Grid + Campus Zine/Collage).
* **Audiens:** Mahasiswa Pendidikan Matematika, dosen, alumni, calon mahasiswa baru, serta mitra eksternal.
* **Karakter Visual:** Intelektual, tegas, transparan, dan berjiwa kekeluargaan (*tactile* seperti jurnal akademik dan zine kampus), selaras dengan *Visual Guidelines* HIMATIKA (Kabinet Ascensia).

---

## 2. Aturan Utama (Strict Rules untuk AI)
1. **Strict Brand Palette:** Dilarang menggunakan warna di luar token pada `design.token.css`. Gunakan kombinasi *Warm Cream Paper* (`#F9F5EE`) sebagai kanvas dasar, *Deep Maroon* (`#4A070A`) untuk struktur/tipografi utama, *Secondary Red* (`#8C0F15`) untuk aksen interaktif, dan *Vibrant Accent* (`#D9782B`) untuk penanda dan dekorasi (aturan khusus di 2a).
2. **Kontras Latar Gelap (Accessibility):** Setiap teks, ikon, atau garis tepi yang berada di atas blok `--color-primary-deep` atau `--color-primary` **wajib** menggunakan warna putih kontras (`#FFFFFF`).

2a. **Vibrant Accent (`--color-accent`, `#D9782B`):** warna sorotan yang hemat; maksimal satu titik fokus aksen per layar. Kontrasnya sudah dihitung, sehingga aturan berikut mengikat:
   * **Boleh:** bentuk dan blok dekoratif besar, penanda angka/indeks besar (bold ≥ 24px), garis penekan tebal (≥ 4px), ikon dan teks **di atas** `--color-primary-deep` (5,03:1), serta sorotan kata kunci pada judul besar di atas deep maroon.
   * **Teks di atas blok aksen** wajib `--color-primary-deep` (5,03:1) atau `--color-text-primary` (5,51:1). **Dilarang teks putih** di atas aksen (hanya 3,15:1; aturan 2 berlaku untuk maroon dan merah saja).
   * **Dilarang** sebagai warna teks, tautan, atau garis tipis di atas krem, surface, atau muted (2,7–3,1:1, tidak lolos).
   * **Dilarang** sebagai warna tombol utama atau status fungsional; tombol utama tetap `--color-primary`. Tombol di atas latar maroon boleh bergaya aksen dengan label maroon.
   * Jangan menempelkan aksen langsung ke `--color-primary` (3,04:1); pisahkan dengan border `--border-brutal` atau jarak.
3. **Sharp Geometry (Sudut Tajam):** Gunakan `border-radius: 0px` (`--radius-sharp`) untuk seluruh kartu konten, tombol, kontainer media, input formulir, dan kotak statistik. Sudut membulat (`--radius-pill`) hanya diizinkan untuk *status badge* kecil atau elemen dekoratif lingkaran geometris.
4. **Exposed Grid & Hard Shadows:** Gunakan garis batas solid `2px solid var(--color-primary-deep)` (`--border-brutal`) dan bayangan solid tanpa *blur* (`--shadow-brutal-md`) untuk menciptakan hierarki visual yang tegas.
5. **Skala Keterbacaan:** Ukuran font minimum untuk paragraf/body text adalah `15px`–`16px`. Dilarang menggunakan ukuran teks di bawah `12px` untuk informasi fungsional.
6. **Aset Visual & Fotografi:** Hindari ilustrasi kartun. Prioritaskan fotografi dokumentasi nyata (kegiatan mahasiswa, gedung kampus, objek fisik) dengan perlakuan *high-contrast*, efek *halftone* tipis, atau komposisi tipografi/simbol matematika ($\Sigma, \pi, \infty$) di atas latar bertekstur *coordinate grid*.

---

## 3. Sistem Tipografi
* **Display & Headings (`--font-serif`):** `Cormorant Garamond` (Weights: 600, 700, Italic).
  * Digunakan untuk judul utama (`h1`, `h2`), judul kartu program kerja, dan angka statistik besar (*hero metrics*).
  * Terapkan *tight letter-spacing* (`-0.05em` hingga `-0.08em`) agar tampilan padat dan editorial.
  * Padukan gaya *Bold* dengan *Italic* pada kata kunci untuk penekanan makna (contoh: `Lebih dari Sekedar *Angka,* Kami adalah Keluarga`).
* **UI, Body & Navigasi (`--font-sans`):** `Poppins` (Weights: 400, 500, 600, 700).
  * Digunakan untuk seluruh menu navigasi, paragraf narasi, formulir, label metadata, dan tombol.

---

## 4. Pola Komponen Organisasi (UI/UX Patterns)
* **Tactile Buttons (`.button-primary` / `.button-secondary`):** Memiliki border `2px` dan *hard shadow*. Saat di-*hover*, tombol bergeser ke kanan-bawah (`translate(2px, 2px)`) dan bayangannya menyusut.
* **Bento Stats Grid (`.stats-grid`):** Kontainer angka pencapaian organisasi (misal: jumlah anggota, tahun berdiri, jumlah program kerja) disusun dalam sel grid yang saling menempel dengan garis pembatas solid.
* **Editorial Content Cards (`.program-card` / `.media-card`):** Kartu standar untuk program kerja, berita, atau repositori akademik (seperti *MatLib* atau *Podcast*). Wajib memiliki nomor indeks arsip (misal: `PROG // 01`), *category tag*, dan tautan aksi penuh di bagian bawah.
* **Sub-Modul / Halaman Turunan:** Halaman spesifik seperti *Warung HIMATIKA* (katalog merchandise/danus), *Kabinet*, atau *Galeri* mewarisi token dan pola kartu yang sama dengan menyesuaikan badge status (`READY` / `PRE-ORDER` / `ARSIP`).
* **Responsive Mobile Navigation:** Navigasi wajib menyediakan tombol *drawer* (`MENU ☰`) yang aksesibel pada layar `< 640px`.

---

## 5. Pemetaan Token untuk Framework (Tailwind CSS / CSS Variables)
Seluruh variabel pada `design.token.css` merupakan *single source of truth*. Jika menggunakan Tailwind CSS, petakan variabel warna, font, dan bayangan solid (`boxShadow: { brutal: '6px 6px 0px var(--color-primary-deep)' }`) ke dalam konfigurasi tema.