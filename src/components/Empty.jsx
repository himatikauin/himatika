export default function Empty({ children = 'Konten sedang disiapkan.' }) {
  return (
    <div className="empty">
      <b>∞</b>
      <p>{children}</p>
    </div>
  )
}
