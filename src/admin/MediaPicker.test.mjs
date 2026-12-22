import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { readFile } from 'node:fs/promises'
import { appendMediaUrl, filterMediaAssets, mediaAssetName, parseMediaUrls, removeMediaUrl } from './mediaPickerUtils.js'

const root = fileURLToPath(new URL('../../', import.meta.url))
const bundle = join(root, 'node_modules', '.cache', 'himatika-media-picker-test.mjs')
await build({
  entryPoints: [join(root, 'src/admin/MediaPicker.jsx')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: bundle,
  jsx: 'automatic',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  plugins: [{
    name: 'mock-media-api',
    setup(buildApi) {
      buildApi.onResolve({ filter: /^\.\.\/lib\/api\/shared$/ }, () => ({ path: 'shared', namespace: 'mock-media-api' }))
      buildApi.onLoad({ filter: /.*/, namespace: 'mock-media-api' }, () => ({
        contents: "export const UPLOAD_FOLDERS = ['events','explores','site','ukb','departments','members','programs']; export const listMediaAssets = async () => []; export const uploadImage = async () => ({}); export const saveUploadedMedia = async () => {};",
        loader: 'js',
      }))
    },
  }],
  logLevel: 'silent',
})
const { MediaField, MediaListField, MediaPickerDialog } = await import(pathToFileURL(bundle).href)
const React = (await import('react')).default
const { renderToStaticMarkup } = await import('react-dom/server')
const html = element => renderToStaticMarkup(element)

test('media picker filters by path, folder, URL, and file id', () => {
  const assets = [
    { file_id: 'abc', file_path: '/site/logo.webp', folder: 'site', url: 'https://ik.test/logo.webp' },
    { file_id: 'xyz', file_path: '/events/1.webp', folder: 'events', url: 'https://ik.test/1.webp' },
  ]
  assert.deepEqual(filterMediaAssets(assets, 'SITE'), [assets[0]])
  assert.deepEqual(filterMediaAssets(assets, 'xyz'), [assets[1]])
  assert.equal(filterMediaAssets(assets, '').length, 2)
})

test('gallery picker appends a selected URL once and removes only the selected reference', () => {
  const first = 'https://ik.test/1.webp'
  const second = 'https://ik.test/2.webp'
  assert.deepEqual(parseMediaUrls(` ${first} \n${first}\n`), [first])
  assert.equal(appendMediaUrl(first, first), first)
  assert.equal(appendMediaUrl(first, second), `${first}\n${second}`)
  assert.equal(removeMediaUrl(`${first}\n${second}`, first), second)
})

test('media path display falls back to the URL basename', () => {
  assert.equal(mediaAssetName({ file_path: '/site/logo.webp', url: 'https://ik.test/else.webp' }), '/site/logo.webp')
  assert.equal(mediaAssetName({ url: 'https://ik.test/assets/logo.webp' }), 'logo.webp')
})

test('single image field renders an empty placeholder and selection control', () => {
  const markup = html(React.createElement(MediaField, { label: 'Poster', value: '', onChange() {} }))
  assert.match(markup, /Belum ada gambar/)
  assert.match(markup, /Pilih dari Media Library/)
})

test('single image field keeps the selected URL and renders its preview', () => {
  const markup = html(React.createElement(MediaField, { label: 'Poster', value: 'https://ik.test/poster.webp', onChange() {} }))
  assert.match(markup, /value="https:\/\/ik.test\/poster.webp"/)
  assert.match(markup, /src="https:\/\/ik.test\/poster.webp"/)
})

test('gallery field has an explicit empty state and a picker control', () => {
  const markup = html(React.createElement(MediaListField, { label: 'Galeri UKB', value: '', onChange() {} }))
  assert.match(markup, /Galeri ini opsional/)
  assert.match(markup, /Tambah dari Media Library/)
})

test('content forms use the picker for profile, event, explore, and optional UKB images', async () => {
  const source = await readFile(join(root, 'src/admin/AdminApp.jsx'), 'utf8')
  assert.match(source, /\['coverUrl','Poster','image','events'\]/)
  assert.match(source, /\['thumbnailUrl','Thumbnail','image','explores'\]/)
  assert.match(source, /\['coverUrl','Sampul opsional','image','ukb'\]/)
  assert.match(source, /\['logoUrl','Logo','image','departments'\]/)
  assert.match(source, /\['photoUrl','Foto','image','members'\]/)
  assert.match(source, /type === 'image'\) control = <MediaField/)
  assert.match(source, /type === 'imageList'\) control = <MediaListField/)
})

test('picker dialog exposes loading state while the media list is being requested', () => {
  const markup = html(React.createElement(MediaPickerDialog, { open: true, onClose() {}, onSelect() {} }))
  assert.match(markup, /role="dialog"/)
  assert.match(markup, /Memuat media/)
})
