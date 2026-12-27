// Format teks sederhana dari panel admin: **tebal**, *miring*, __garis bawah__, "- " poin, "1. " nomor.
// Tidak memakai HTML mentah, sehingga aman dari sisipan skrip.
const INLINE = /(\*\*(.+?)\*\*(?!\*)|__(.+?)__|\*(?!\s)([^*]+?)\*)/

export function inline(text) {
  const value = String(text ?? '')
  const match = INLINE.exec(value)
  if (!match) return value
  const [whole, , bold, underline, italic] = match
  const Tag = bold ? 'strong' : underline ? 'u' : 'em'
  return <>{value.slice(0, match.index)}<Tag>{inline(bold || underline || italic)}</Tag>{inline(value.slice(match.index + whole.length))}</>
}

// Teks polos untuk ringkasan di kartu.
export function plain(text) {
  return String(text ?? '')
    .replace(/^\s*(-|\d+\.)\s+/gm, '')
    .replace(/\*\*(.+?)\*\*(?!\*)/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/\*(?!\s)([^*]+?)\*/g, '$1')
}

export function RichText({ text, className = '' }) {
  const blocks = []
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const item = /^\s*(-|\d+\.)\s+(.*)$/.exec(line)
    const type = item ? (item[1] === '-' ? 'ul' : 'ol') : line.trim() ? 'p' : null
    const last = blocks[blocks.length - 1]
    if (!type) { if (last) last.closed = true; continue }
    const content = item ? item[2] : line
    if (last && !last.closed && last.type === type) last.lines.push(content)
    else blocks.push({ type, lines: [content], start: type === 'ol' ? Number.parseInt(item[1], 10) : undefined })
  }
  return <div className={`rich-text ${className}`.trim()}>{blocks.map((block, i) => {
    if (block.type === 'p') return <p key={i}>{block.lines.map((line, j) => <span key={j}>{j > 0 && <br />}{inline(line)}</span>)}</p>
    const List = block.type
    return <List key={i} start={block.start}>{block.lines.map((line, j) => <li key={j}>{inline(line)}</li>)}</List>
  })}</div>
}
