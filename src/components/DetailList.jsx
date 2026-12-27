import { inline } from '../lib/richText'

export default function DetailList({ title, items }) {
  return (
    <section className="detail-block">
      <h2>{title}</h2>
      <ul>
        {items.map((x, i) => (
          <li key={i}>{inline(x)}</li>
        ))}
      </ul>
    </section>
  )
}
