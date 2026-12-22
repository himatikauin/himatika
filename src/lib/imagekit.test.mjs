// Jalankan: node --test src/lib/imagekit.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { IMAGEKIT_URL_ENDPOINT, imageKitUrl } from './imagekit.js'

test('endpoint bawaan adalah akun resmi HIMATIKA tanpa garis miring di ujung', () => {
  assert.equal(IMAGEKIT_URL_ENDPOINT, 'https://ik.imagekit.io/sp33ajhm6')
})

test('imageKitUrl merapikan garis miring dan query', () => {
  assert.equal(imageKitUrl('/assets/brand/logo_himatika_plain.webp', 'tr=w-100'), 'https://ik.imagekit.io/sp33ajhm6/assets/brand/logo_himatika_plain.webp?tr=w-100')
  assert.equal(imageKitUrl('assets/other/mainHero.webp'), 'https://ik.imagekit.io/sp33ajhm6/assets/other/mainHero.webp')
  assert.equal(imageKitUrl('//assets/x.jpg', '?tr=w-50'), 'https://ik.imagekit.io/sp33ajhm6/assets/x.jpg?tr=w-50')
})
