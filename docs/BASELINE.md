# Baseline WP1 — HIMATIKA Website

**Tanggal pemeriksaan:** 17 Desember 2026  
**Status:** WP1 selesai sebagai baseline teknis. Build berhasil; lint masih memiliki temuan aplikasi dan audit dependency menunjukkan 17 vulnerability. WP2–WP4 belum dikerjakan.

## Lingkungan dan instalasi

| Komponen | Versi / kondisi |
|---|---|
| Node.js | `v26.15.0` |
| npm | `11.21.3` |
| Persyaratan proyek | Node.js `>=22.18.0` — terpenuhi |
| npm ping | Berhasil |
| `npm ci` | Berhasil; 178 packages terpasang (hasil uji terbaru yang diberikan pemilik proyek) |

## Build

`npm run build` berhasil: Vite `7.2.2` mentransformasi 443 modul dan menghasilkan bundle produksi. Eksekusi lokal juga berhasil dengan keluaran yang sama. Node menampilkan peringatan deprecation `module.register()` (`DEP0205`), tetapi tidak menghalangi build.

## ESLint dan cakupan lint

Proyek menggunakan ESLint 9 flat config melalui `eslint.config.js`; skrip `lint` menjalankan `eslint .`. Konfigurasi semula hanya mengecualikan `dist`, sehingga berkas hasil optimasi Vite di `.vite/deps` ikut diperiksa. Perubahan pada `eslint.config.js` menambahkan global ignore berikut:

```js
globalIgnores(['.vite/**', 'node_modules/**', 'dist/**'])
```

Aturan lint yang ada tidak diubah. Setelah pengecualian diterapkan, `npm run lint` memeriksa kode aplikasi dan menghasilkan **11 errors, 0 warnings**.

### Temuan kode aplikasi tersisa

| File | Jenis masalah | Jumlah |
|---|---|---:|
| `src/components/EventSection.jsx` | `no-unused-vars` (`motion`); `react-hooks/rules-of-hooks` (`useTransform` dipanggil di callback) | 2 |
| `src/components/Profile.jsx` | `no-unused-vars` (`selectedBidang`, `setSelectedBidang`) | 2 |
| `src/components/icons.jsx` | `no-unused-vars` (`props` tidak dipakai pada lima deklarasi ikon) | 5 |
| `src/data/event.js` | `no-unused-vars` (`getLogo`) | 1 |
| `src/index.js` | `no-undef` (`tailwind`) | 1 |
| **Total** |  | **11 errors, 0 warnings** |

Tidak ada refactor atau perbaikan kode aplikasi dalam WP1; temuan ini dicatat sebagai baseline.

## Audit dependency

`npm audit` online berhasil dijalankan dan mencatat **17 vulnerability** pada 17 paket: 1 low, 4 moderate, 10 high, dan 2 critical. Semua package di bawah bersifat transitive kecuali `vite`, yang merupakan direct devDependency. Rantai dependency yang disebut adalah jalur utama yang terdeteksi (`npm explain`); beberapa package dapat memiliki lebih dari satu parent.

| Package terpasang | Severity | Dependency terdampak / jalur utama |
|---|---|---|
| `@babel/core@7.28.5` | Low | `@vitejs/plugin-react` → Babel |
| `@humanfs/node@0.16.7` | Moderate | `eslint` |
| `ajv@6.12.6` | Moderate | `eslint` / `@eslint/eslintrc` |
| `baseline-browser-mapping@2.8.26` | Moderate | `browserslist` → Babel tooling |
| `brace-expansion@1.1.12` | High | `minimatch` → `eslint` |
| `browserslist@4.28.0` | High | Babel compilation targets |
| `cross-spawn@7.0.6` | Critical | `eslint` |
| `flatted@3.3.3` | High | `flat-cache` → `eslint` |
| `js-yaml@4.1.0` | High | `@eslint/eslintrc` → `eslint` |
| `minimatch@3.1.2` | High | `eslint` / konfigurasi ESLint |
| `nanoid@3.3.11` | High | `postcss` → `vite` |
| `picomatch@4.0.3` | High | `vite` / `tinyglobby` |
| `postcss@8.5.6` | High | `vite` |
| `rollup@4.53.2` | High | `vite` |
| `semver@6.3.1` | Moderate | Babel compilation targets |
| `source-map-js@1.2.1` | High | `postcss` → `vite` dan Tailwind |
| `vite@7.2.2` | Critical | Direct devDependency; advisories mencakup Vite dan `launch-editor` |

Temuan berasal dari beberapa advisory untuk satu package; total severity pada ringkasan npm adalah hitungan vulnerability, bukan hitungan nama package yang unik. npm menandai tersedianya perbaikan untuk seluruh temuan, tetapi tidak ada `npm audit fix`, perubahan versi, maupun perubahan `package-lock.json` yang dilakukan. Perlu analisis kompatibilitas dan persetujuan pemilik proyek sebelum pembaruan dependency.

### Peringatan install script esbuild

Paket `esbuild@0.25.12` mendeklarasikan `postinstall: node install.js`, yang menyiapkan binary platform. Instalasi terbaru dilaporkan berhasil meskipun ada peringatan install script. Binary esbuild tersedia sebagai dependency Vite dan production build berhasil mentransformasi 443 modul; tidak ada dampak build yang teramati. Build yang berhasil tidak menghapus kebutuhan untuk meninjau ulang warning ketika instalasi dijalankan pada lingkungan lain.

## Status dan tindak lanjut

WP1 telah menghasilkan baseline yang dapat ditinjau: runtime memenuhi minimum, instalasi dan build berhasil, cakupan ESLint sudah mengecualikan direktori generated/dependency, serta hasil lint dan audit sudah dicatat. Lint aplikasi masih gagal pada 11 error yang terdaftar; audit mencatat dua critical vulnerability termasuk pada Vite. Rekomendasi untuk langkah berikutnya adalah menilai dan merencanakan pembaruan dependency dengan pemeriksaan kompatibilitas, lalu menangani error lint aplikasi sesuai persetujuan pemilik proyek. Tidak ada pembaruan dependency otomatis.

WP2 (integrasi backend), WP3, dan WP4 belum dimulai. Pekerjaan dihentikan pada WP1 sesuai batas permintaan.
