# Aset ImageKit HIMATIKA

Akun resmi: `https://ik.imagekit.io/sp33ajhm6` (endpoint publik, bukan rahasia). Kode memakainya lewat satu modul,
`src/lib/imagekit.js`, yang dapat diganti dengan `VITE_IMAGEKIT_URL_ENDPOINT` di `.env`.

**Private key tidak pernah ada di kode, `.env`, maupun dokumen ini.** Ia hanya hidup sebagai secret Edge Function Supabase
(lihat `supabase/README.md`). Gambar yang diunggah lewat panel admin disimpan di folder `/uploads/...` dan dicatat di `media_assets`.

## Struktur folder yang diharapkan (73 file)

```
assets/
├── bidang/
│   ├── logo/  logo_kp.png, logo_pao.png, logo_pi.png, logo_pkeak.png, logo_pkw.png,
│   │          logo_pm.png, logo_po.png, logo_ppm.png, logo_ps.png                         (9)
│   └── pic/   grup_dph.png + grup_kp.png, grup_pao.png, grup_pi.png, grup_pkeak.png,
│              grup_pkw.png, grup_pm.png, grup_po.png, grup_ppm.png, grup_ps.png          (10)
├── brand/     logo_himatika_plain.webp, logo_himatika_round.webp, logo_kabinet_plain.webp,
│              logo_kabinet_round.webp, logo_KB-1.webp … logo_KB-4.webp, logo_uin.webp    (9)
├── event/     absolute/1–5, himaabdi/1–5, teorema/1–10, stukom/1–10, gamma/1–12 (.webp) (42)
└── other/     kabinetEsca_jpg.png, mainHero.webp, matlib.webp                            (3)
```

Nama file harus sama persis, termasuk huruf besar-kecil. Periksa dari komputer Anda (tanpa private key):

```bash
node scripts/verify-imagekit-assets.mjs
```

Skrip melaporkan file yang **hilang (404)** terpisah dari yang **tidak bisa diperiksa** (jaringan/server).

## Siapa memakai apa

| File | Dipakai oleh |
| --- | --- |
| `other/mainHero.webp` | Latar Hero (`Hero.jsx`); juga `site_settings.hero_image_url` lewat migrasi 008 |
| `brand/logo_himatika_plain.webp` | Logo Navbar (`Navbar.jsx`, cadangan `/hima.svg`); `site_settings.logo_url` lewat 008 |
| `brand/logo_kabinet_plain.webp` | `site_settings.cabinet_logo_url` lewat 008 |
| `event/<folder>/N.webp` | Sampul dan galeri lima acara bawaan: lewat 008 (database) dan `src/data/event.js` (data cadangan) |
| `other/matlib.webp`, `other/kabinetEsca_jpg.png` | Thumbnail Eksplorasi "MatLib" dan "After Movie Kabinet ESCALOGIA" |
| `bidang/logo/logo_<kode>.png` | `departments.logo_url` sembilan bidang lewat 008 |
| `bidang/pic/grup_<kode>.png`, `grup_dph.png` | `departments.photo_url` (kolom dari migrasi 007) |

Belum dipakai kode: `logo_himatika_round`, `logo_kabinet_round`, `logo_KB-1…4`, `logo_uin`. Tersedia untuk Footer, Kontak, atau halaman Profil
pada Tahap 2. Logo per acara (`logoAbsolute.webp`, dst.) tidak ada di struktur ini, sehingga `logo_url` acara dikosongkan.

## Kode bidang

`kp`, `pao`, `pi`, `pkeak`, `pkw`, `pm`, `po`, `ppm`, `ps`. Migrasi 008 memakainya sebagai slug tetap, dengan nama sementara
"[Sementara] Bidang KP" dan seterusnya. Nama lengkap tiap bidang menunggu pengurus; ganti lewat Admin → Profil → Bidang.
