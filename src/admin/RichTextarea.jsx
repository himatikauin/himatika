import { useRef } from 'react'

const BUTTONS = [['B', 'Tebal', '**'], ['I', 'Miring', '*'], ['U', 'Garis bawah', '__']]

export default function RichTextarea({ value, onChange, rows = 5 }) {
  const ref = useRef(null)

  function apply(change) {
    const el = ref.current
    const [next, start, end] = change(el.value, el.selectionStart, el.selectionEnd)
    onChange(next)
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start, end) })
  }

  const wrap = mark => apply((text, a, b) => {
    const selected = text.slice(a, b) || 'teks'
    return [text.slice(0, a) + mark + selected + mark + text.slice(b), a + mark.length, a + mark.length + selected.length]
  })

  const list = numbered => apply((text, a, b) => {
    const from = text.lastIndexOf('\n', a - 1) + 1
    const found = text.indexOf('\n', b)
    const to = found < 0 ? text.length : found
    const block = text.slice(from, to).split('\n').map((line, i) => `${numbered ? `${i + 1}.` : '-'} ${line.replace(/^\s*(-|\d+\.)\s+/, '')}`).join('\n')
    return [text.slice(0, from) + block + text.slice(to), from + block.length, from + block.length]
  })

  const style = 'border-2 border-[#4A070A] bg-white px-3 py-1'
  return <div className="grid gap-1">
    <div className="flex flex-wrap gap-2">
      {BUTTONS.map(([label, title, mark]) => <button key={mark} type="button" title={title} className={style} onClick={() => wrap(mark)}>{label}</button>)}
      <button type="button" className={style} onClick={() => list(false)}>• Poin</button>
      <button type="button" className={style} onClick={() => list(true)}>1. Nomor</button>
    </div>
    <textarea ref={ref} rows={rows} value={value} onChange={event => onChange(event.target.value)} className="border-2 p-2" />
  </div>
}
