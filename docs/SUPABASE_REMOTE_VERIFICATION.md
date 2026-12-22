# Verifikasi Read-Only Supabase HIMATIKA

**Tanggal:** 18 Desember 2026  
**Project ref terverifikasi:** `mzbzjsgxldduyhpnxxii`  
**API URL:** `https://mzbzjsgxldduyhpnxxii.supabase.co`  
**Metode:** Supabase MCP read-only (`list_tables`, `list_migrations`, dan query katalog `SELECT`). Tidak ada perubahan database.

## Ringkasan kondisi remote

| Pemeriksaan | Hasil |
|---|---|
| Tabel schema `public` | Tidak ada tabel yang dikembalikan MCP. |
| Tabel aplikasi HIMATIKA | Tidak tersedia pada `public` saat diperiksa. |
| Migration tercatat | MCP mengembalikan `migrations: []`; tidak ada migration aplikasi 001–005 tercatat. |
| Metadata fungsi, policy, trigger di `public` | Query katalog read-only tidak mengembalikan objek (`null` untuk agregat kosong). |
| `site_settings` / `core_values` | Tidak dapat diperiksa sebagai kolom/data karena tabel `site_settings` tidak tersedia pada `public`. Hasil ini bukan bukti bahwa kolom berisi atau tidak berisi data di schema lain atau sumber lain. |
| `media_assets` | Tidak tersedia pada schema `public` yang diperiksa. |
| Relasi foreign key aplikasi | Tidak ada tabel aplikasi `public` yang terlihat untuk memiliki relasi. |

Query metadata yang digunakan hanya `SELECT` katalog (`information_schema` dan `pg_catalog`); tidak menjalankan fungsi aplikasi maupun DDL/DML.

## Kesesuaian dengan implementasi lokal

Migration lokal 001–005 merencanakan tabel `site_settings`, `events`, `explores`, `ukb`, `departments`, `org_members`, `programs`, `admin_users`, dan `media_assets`, beserta RPC `is_himatika_admin` dan `himatika_role`, policy RLS, relasi, serta trigger. Tidak satu pun tabel aplikasi tersebut tampak pada `public` remote dalam pemeriksaan ini.

Akibatnya, API dan Admin Dashboard lokal yang membaca/menulis tabel tersebut belum dapat berfungsi terhadap database remote. Login mungkin dapat melakukan autentikasi Supabase Auth, tetapi otorisasi admin dari RPC dan operasi konten/media belum siap sampai objek database yang diperlukan tersedia.

## Risiko `core_values` dan Migration 004

Migration 004 berisi:

```sql
alter table public.site_settings drop column if exists core_values;
```

MCP tidak menemukan tabel `public.site_settings`, sehingga kolom dan isinya tidak bisa diperiksa. Migration 001 lokal tidak mendefinisikan `core_values`, tetapi itu tidak membuktikan kolom tersebut tidak ada di database remote melalui schema/riwayat lain. Jangan menjalankan migration 004 sebelum pemilik menyetujui cara memeriksa dan, bila perlu, mempreservasi data.

## Rekomendasi urutan

1. Pemilik memastikan target project dan memberi persetujuan untuk tahap perubahan database.
2. Sebelum migration 004, lakukan pemeriksaan read-only atas keberadaan dan isi `public.site_settings.core_values` setelah tabel tersedia atau melalui sumber historis yang relevan. Jika ada data, tentukan ekspor/pemetaan preservasi terlebih dahulu.
3. Tinjau migration 001–005 secara berurutan dan dampak tiap migration terhadap kemungkinan objek/data yang sudah ada.
4. Setelah persetujuan eksplisit, terapkan migration melalui metode yang disetujui; verifikasi tabel, kolom, foreign key, RLS/policies, fungsi/RPC, dan trigger sesudahnya.
5. Baru kemudian konfigurasi secrets dan deploy Edge Function dengan persetujuan terpisah.

## Persetujuan yang dibutuhkan

- Persetujuan eksplisit pemilik sebelum menjalankan migration apa pun pada remote.
- Keputusan preservasi `core_values` sebelum menjalankan migration 004.
- Persetujuan terpisah sebelum mengatur secrets atau deploy Edge Function.

Audit ini tidak mengubah source/config, secrets, Edge Function, atau database, dan tidak mengunggah media.
