export async function persistUploadedMedia(sb, asset) {
  const row = { file_id: asset.fileId, url: asset.url, file_path: asset.path || '', folder: asset.folder }
  const inserted = await sb.from('media_assets').insert(row)
  if (!inserted.error) return

  // Ulangi metadata saja. Jangan unggah ulang bytes jika respons database gagal.
  try {
    const retried = await sb.from('media_assets')
      .upsert(row, { onConflict: 'file_id', ignoreDuplicates: true })
      .select('file_id, url')
      .maybeSingle()
    if (!retried.error && retried.data?.file_id && retried.data.url === asset.url) return
  } catch {
    // Pemeriksaan akhir di bawah menentukan apakah retry sebenarnya tersimpan.
  }

  try {
    const existing = await sb.from('media_assets').select('file_id, url').eq('file_id', asset.fileId).maybeSingle()
    if (!existing.error && existing.data?.url === asset.url) return
  } catch {
    // Jangan menyatakan sukses tanpa bukti baris metadata.
  }
  throw new Error(`Upload ImageKit berhasil, tetapi metadata belum tercatat. Jangan unggah ulang file; ulangi pencatatan untuk fileId ${asset.fileId}.`)
}
