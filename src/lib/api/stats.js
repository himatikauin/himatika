// Statistik beranda (PRD P-04). Tanpa impor agar bisa diuji langsung dengan `node --test`.
//
// Disimpan di site_settings.stats sebagai [{ value, label }]. "Tahun perjalanan"
// tidak disimpan: dihitung dari tanggal berdiri lewat yearsSince().
// Di panel admin daftar ini diedit sebagai teks, satu statistik per baris: "nilai | label".

export const MAX_STATS = 6
const MAX_VALUE_LENGTH = 12
const MAX_LABEL_LENGTH = 40

const clean = v => (v === null || v === undefined ? '' : String(v).trim())

// Dipakai saat membaca dari database: bentuk yang rusak diabaikan, tidak melempar galat.
export function mapStats(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map(item => ({ value: clean(item?.value), label: clean(item?.label) }))
    .filter(item => item.value && item.label)
    .slice(0, MAX_STATS)
}

// Array -> teks untuk textarea admin.
export function statsToLines(stats) {
  return mapStats(stats)
    .map(item => `${item.value} | ${item.label}`)
    .join('\n')
}

// Teks (atau array) dari form -> array siap simpan. Melempar galat berbahasa Indonesia bila tidak valid.
export function normalizeStats(input) {
  if (Array.isArray(input)) {
    return validate(input.map(item => ({ value: clean(item?.value), label: clean(item?.label) })).filter(i => i.value || i.label))
  }
  const rows = clean(input)
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const cut = line.indexOf('|')
      if (cut === -1) throw new Error(`Statistik "${line}" harus berformat "nilai | label", mis. 50+ | Anggota aktif.`)
      return { value: clean(line.slice(0, cut)), label: clean(line.slice(cut + 1)) }
    })
  return validate(rows)
}

function validate(rows) {
  if (rows.length > MAX_STATS) throw new Error(`Statistik beranda maksimal ${MAX_STATS} baris.`)
  for (const { value, label } of rows) {
    if (!value || !label) throw new Error('Setiap statistik harus punya nilai dan label, mis. 50+ | Anggota aktif.')
    if (value.length > MAX_VALUE_LENGTH) throw new Error(`Nilai statistik "${value}" terlalu panjang (maksimal ${MAX_VALUE_LENGTH} karakter).`)
    if (label.length > MAX_LABEL_LENGTH) throw new Error(`Label statistik "${label}" terlalu panjang (maksimal ${MAX_LABEL_LENGTH} karakter).`)
  }
  return rows
}

// Jumlah tahun penuh sejak tanggal berdiri (YYYY-MM-DD). null bila tanggal kosong/tidak valid.
export function yearsSince(foundedDate, today = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(foundedDate || '')
  if (!m) return null
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  let years = today.getFullYear() - y
  const beforeAnniversary = today.getMonth() + 1 < mo || (today.getMonth() + 1 === mo && today.getDate() < d)
  if (beforeAnniversary) years -= 1
  return years >= 0 ? years : null
}

// Gabungan untuk kotak bento beranda: tahun perjalanan (otomatis) + statistik manual dari admin.
export function buildHomeStats(settings, today = new Date()) {
  const years = yearsSince(settings?.foundedDate, today)
  const auto = years === null ? [] : [{ value: `${years}+`, label: 'Tahun perjalanan' }]
  return [...auto, ...mapStats(settings?.stats)]
}
