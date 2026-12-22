# Audit Awal Supabase — HIMATIKA

**Tanggal audit:** 17 Desember 2026  
**Metode:** Supabase MCP, hanya operasi baca (metadata katalog dan daftar resource). Tidak ada perubahan database atau konfigurasi.

## Ringkasan

| Area | Hasil |
|---|---|
| Project terhubung | Ref `mzbzjsgxldduyhpnxxii`; URL `https://mzbzjsgxldduyhpnxxii.supabase.co` |
| Schema yang terlihat | 10 schema; daftar lengkap di bawah |
| Tabel aplikasi di `public` | Tidak ada |
| Kolom, primary key, foreign key, relasi pada `public` | Tidak ada karena belum ada tabel `public` |
| Status RLS tabel `public` | Tidak ada tabel yang bisa dinilai |
| Policy RLS `public` | Tidak ditemukan |
| Edge Functions | Tidak ada |
| Storage Buckets | Tidak ada |

Tool yang tersedia mengungkapkan project ref dan URL API, tetapi tidak memberikan nama tampilan project. Ref tersebut menjadi identitas project dalam laporan ini.

## Schema database

Daftar schema yang dikembalikan katalog Supabase/PostgreSQL:

| Schema | Keterangan umum |
|---|---|
| `auth` | Sistem autentikasi Supabase |
| `extensions` | Ekstensi PostgreSQL |
| `graphql` | Infrastruktur GraphQL |
| `graphql_public` | Endpoint/schema GraphQL publik |
| `pg_toast` | Penyimpanan internal PostgreSQL |
| `pgbouncer` | Metadata koneksi pooler |
| `public` | Schema aplikasi; saat audit tidak memiliki tabel |
| `realtime` | Infrastruktur Supabase Realtime |
| `storage` | Infrastruktur Supabase Storage |
| `vault` | Infrastruktur Vault Supabase |

Schema `auth`, `extensions`, `graphql`, `graphql_public`, `pg_toast`, `pgbouncer`, `realtime`, `storage`, dan `vault` merupakan schema platform/infrastruktur. Tabel internal di dalamnya dikelola oleh PostgreSQL atau Supabase; daftar tabel aplikasi yang menjadi fokus audit website adalah schema `public`.

## Tabel `public`, kolom, kunci, dan relasi

MCP `list_tables` dengan schema `public` dan detail verbose mengembalikan daftar kosong (`tables: []`). Dengan demikian, tidak terdapat tabel `public` untuk dirinci:

| Item | Hasil |
|---|---|
| Tabel | 0 |
| Kolom dan tipe data | Tidak ada |
| Primary key | Tidak ada |
| Foreign key | Tidak ada |
| Relasi antartabel aplikasi | Tidak ada |

Kesimpulan ini hanya menyatakan bahwa belum ada tabel di `public`; tidak menyatakan bahwa database Supabase tidak memiliki tabel sistem pada schema internal.

## Row Level Security dan kebijakan

Pemeriksaan katalog `pg_class` untuk tabel/partition di `public` menghasilkan nol baris. Query `pg_policies` dengan filter `public` juga tidak menghasilkan kebijakan.

| Pemeriksaan `public` | Hasil |
|---|---|
| Tabel dengan RLS aktif | 0 (tidak ada tabel) |
| Tabel dengan RLS dipaksa (`FORCE ROW LEVEL SECURITY`) | 0 (tidak ada tabel) |
| Kebijakan RLS | 0 |

Karena tidak ada tabel aplikasi, belum ada konfigurasi RLS aplikasi yang dapat dievaluasi. Saat tabel dibuat untuk website, status RLS dan policy aksesnya perlu diputuskan sebelum tabel digunakan melalui API.

## Edge Functions dan Storage

| Resource | Hasil |
|---|---|
| Edge Functions | `list_edge_functions` mengembalikan `functions: []` |
| Storage Buckets | Katalog `storage.buckets` kosong |

## Dampak untuk pengembangan website

Pada saat audit, database yang terhubung belum menunjukkan tabel aplikasi, relasi, kebijakan RLS, Edge Functions, atau bucket untuk aset. Oleh karena itu, website belum memiliki struktur data aplikasi yang terlihat di schema `public`. Sebelum integrasi backend, struktur yang diharapkan perlu dicocokkan dengan pemilik proyek dan migrasi yang direncanakan; audit ini tidak membuat atau mengubah struktur tersebut.

## Batasan audit

- Audit ini mencatat metadata schema dan resource Supabase yang dikembalikan MCP pada waktu pemeriksaan; kondisi dapat berubah setelah audit.
- Identitas project hanya dapat dipastikan dari URL dan ref, karena nama tampilan project tidak diberikan oleh tool yang tersedia.
- Audit tidak membaca isi data pengguna dan tidak memodifikasi database, policy, konfigurasi, Edge Functions, maupun Storage.
- Metadata seluruh schema internal menunjukkan adanya tabel platform, tetapi rincian tabel internal tidak disajikan sebagai inventaris tabel aplikasi. Fokus rincian kolom, key, relasi, dan RLS adalah `public` sesuai tujuan audit website.
