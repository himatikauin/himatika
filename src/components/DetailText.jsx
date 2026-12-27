export default function DetailText({ title, text }) {
  return (
    <section className="detail-block">
      <h2>{title}</h2>
      <p>{text}</p>
    </section>
  )
}
