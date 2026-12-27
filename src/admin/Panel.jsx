export function SidePanel({ title, onClose, children }) {
  return <div className="admin-modal" onKeyDown={event => event.key === 'Escape' && onClose()}>
    <div className="admin-backdrop" onClick={onClose} />
    <section className="admin-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="admin-panel-head"><h2>{title}</h2><button type="button" className="btn-close" aria-label="Tutup panel" onClick={onClose}>✕</button></div>
      {children}
    </section>
  </div>
}

export function ConfirmSave({ onSave, onDiscard, onCancel }) {
  return <div className="admin-confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
    <div>
      <p id="confirm-title">Apakah Anda mau menyimpan perubahan?</p>
      <div className="admin-confirm-actions">
        <button type="button" className="btn-save" onClick={onSave} autoFocus>✓ Simpan</button>
        <button type="button" className="btn-discard" onClick={onDiscard}>✕ Buang</button>
      </div>
      <button type="button" className="btn-back" onClick={onCancel}>Lanjut mengedit</button>
    </div>
  </div>
}
