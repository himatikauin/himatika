import { MediaField } from './MediaPicker'
import RichTextarea from './RichTextarea'

export default function CabinetItems({ legend, items, onChange, titleLabel, withText = false, addLabel }) {
  const set = (index, patch) => onChange(items.map((item, i) => i === index ? { ...item, ...patch } : item))
  return <fieldset className="admin-links md:col-span-2">
    <legend>{legend}</legend>
    {items.map((item, i) => <div key={i} className="admin-item">
      <input aria-label={titleLabel} placeholder={titleLabel} value={item.title || ''} onChange={e => set(i, { title: e.target.value })} />
      <MediaField label="Gambar" value={item.imageUrl || ''} folder="site" onChange={imageUrl => set(i, { imageUrl })} />
      {withText && <RichTextarea rows={3} value={item.text || ''} onChange={text => set(i, { text })} />}
      <button type="button" className="btn-discard" onClick={() => onChange(items.filter((_, x) => x !== i))}>Hapus</button>
    </div>)}
    <button type="button" onClick={() => onChange([...items, { title: '', imageUrl: '', text: '' }])}>{addLabel}</button>
  </fieldset>
}
