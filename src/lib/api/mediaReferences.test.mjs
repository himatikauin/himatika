import test from 'node:test'
import assert from 'node:assert/strict'
import { collectMediaReferences, getUnusedMediaUrls } from './mediaReferences.js'

test('media reference index finds scalar and gallery references across content types', () => {
  const result = collectMediaReferences(
    ['https://ik.test/a.webp', 'https://ik.test/b.webp', 'https://ik.test/unused.webp'],
    {
      settings: [{ hero_image_url: 'https://ik.test/a.webp?tr=w-600' }],
      events: [{ cover_url: 'https://ik.test/b.webp', gallery_urls: ['https://ik.test/a.webp'] }],
      explores: [],
      ukb: [],
      departments: [{ photo_url: 'https://ik.test/b.webp' }],
      members: [],
      programs: [{ gallery_urls: ['https://ik.test/a.webp'] }],
    },
  )

  assert.deepEqual(result, {
    'https://ik.test/a.webp': ['Pengaturan situs', 'Acara', 'Program kerja'],
    'https://ik.test/b.webp': ['Acara', 'Bidang'],
    'https://ik.test/unused.webp': [],
  })
})

test('media reference index deduplicates repeated urls and source labels', () => {
  const result = collectMediaReferences(
    ['https://ik.test/a.webp', 'https://ik.test/a.webp'],
    { events: [{ cover_url: 'https://ik.test/a.webp', gallery_urls: ['https://ik.test/a.webp'] }] },
  )
  assert.deepEqual(result, { 'https://ik.test/a.webp': ['Acara'] })
})

test('media cleanup keeps referenced media and removes only confirmed unused urls', () => {
  const urls = ['https://ik.test/shared.webp', 'https://ik.test/unused.webp']
  const result = getUnusedMediaUrls(urls, { [urls[0]]: ['Acara'], [urls[1]]: [] })
  assert.deepEqual(result, [urls[1]])
})
