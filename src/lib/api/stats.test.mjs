// Jalankan: node --test src/lib/api/stats.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { mapStats, statsToLines, normalizeStats, yearsSince, buildHomeStats, MAX_STATS } from './stats.js'

test('normalizeStats: teks "nilai | label" menjadi array', () => {
  assert.deepEqual(normalizeStats('50+ | Anggota aktif\n 5 |Program unggulan \n\n'), [
    { value: '50+', label: 'Anggota aktif' },
    { value: '5', label: 'Program unggulan' },
  ])
})

test('normalizeStats: kosong menghasilkan array kosong', () => {
  assert.deepEqual(normalizeStats(''), [])
  assert.deepEqual(normalizeStats(undefined), [])
  assert.deepEqual(normalizeStats([]), [])
})

test('normalizeStats: label boleh memuat tanda |', () => {
  assert.deepEqual(normalizeStats('3 | A | B'), [{ value: '3', label: 'A | B' }])
})

test('normalizeStats: menolak baris tanpa pemisah, tanpa nilai/label, dan terlalu panjang', () => {
  assert.throws(() => normalizeStats('50 anggota'), /nilai \| label/)
  assert.throws(() => normalizeStats('| Anggota'), /nilai dan label/)
  assert.throws(() => normalizeStats('50+ |'), /nilai dan label/)
  assert.throws(() => normalizeStats('1234567890123 | A'), /terlalu panjang/)
  assert.throws(() => normalizeStats(`1 | ${'x'.repeat(41)}`), /terlalu panjang/)
})

test(`normalizeStats: maksimal ${MAX_STATS} baris`, () => {
  const lines = Array.from({ length: MAX_STATS + 1 }, (_, i) => `${i} | Item ${i}`).join('\n')
  assert.throws(() => normalizeStats(lines), /maksimal/)
})

test('normalizeStats: menerima array dari kode', () => {
  assert.deepEqual(normalizeStats([{ value: ' 5 ', label: ' Program ' }]), [{ value: '5', label: 'Program' }])
})

test('statsToLines dan normalizeStats saling berbalik', () => {
  const stats = [{ value: '50+', label: 'Anggota aktif' }, { value: '5', label: 'Program unggulan' }]
  assert.deepEqual(normalizeStats(statsToLines(stats)), stats)
})

test('mapStats: mengabaikan data rusak dari database', () => {
  assert.deepEqual(mapStats(null), [])
  assert.deepEqual(mapStats({}), [])
  assert.deepEqual(mapStats([null, { value: '1' }, { label: 'x' }, { value: '2', label: 'Ok' }]), [{ value: '2', label: 'Ok' }])
})

test('yearsSince: tahun penuh sejak 2 Desember 1999', () => {
  assert.equal(yearsSince('1999-12-02', new Date(2026, 11, 1)), 26) // sehari sebelum ulang tahun
  assert.equal(yearsSince('1999-12-02', new Date(2026, 11, 2)), 27) // tepat hari ulang tahun
  assert.equal(yearsSince('1999-12-02', new Date(2026, 11, 20)), 27)
  assert.equal(yearsSince('1999-12-02', new Date(2027, 0, 5)), 27)
})

test('yearsSince: tanggal kosong atau tidak valid -> null', () => {
  assert.equal(yearsSince(null), null)
  assert.equal(yearsSince(''), null)
  assert.equal(yearsSince('02-12-1999'), null)
  assert.equal(yearsSince('2999-01-01', new Date(2026, 0, 1)), null)
})

test('buildHomeStats: tahun perjalanan otomatis + statistik admin', () => {
  const settings = { foundedDate: '1999-12-02', stats: [{ value: '50+', label: 'Anggota aktif' }] }
  assert.deepEqual(buildHomeStats(settings, new Date(2026, 11, 20)), [
    { value: '27+', label: 'Tahun perjalanan' },
    { value: '50+', label: 'Anggota aktif' },
  ])
})

test('buildHomeStats: tanpa tanggal berdiri hanya statistik admin; tanpa keduanya kosong', () => {
  assert.deepEqual(buildHomeStats({ stats: [{ value: '5', label: 'Program' }] }), [{ value: '5', label: 'Program' }])
  assert.deepEqual(buildHomeStats({}), [])
  assert.deepEqual(buildHomeStats(undefined), [])
})
