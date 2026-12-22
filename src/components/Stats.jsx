// Bento stats beranda (PRD P-04, Design.md "Bento Stats Grid").
// Sel saling menempel dengan garis pembatas solid; sudut tajam; bayangan keras tanpa blur.
// Kontras mengikuti PRD bagian 11: angka maroon di atas latar muted; aksen oranye hanya
// dipakai untuk tanda "+" pada angka besar (bold >= 24px), tidak untuk teks kecil.
//
// Props: stats = [{ value, label }] — biasanya hasil buildHomeStats() dari lib/api/stats.js.
// Tanpa data, komponen tidak menampilkan apa pun (tidak ada kotak kosong).
import React from 'react'

const SERIF = "'Cormorant Garamond', Georgia, serif"
const SANS = "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif"

// "50+" -> ["50", "+"]; nilai tanpa "+" dibiarkan utuh.
function splitPlus(value) {
  return value.length > 1 && value.endsWith('+') ? [value.slice(0, -1), '+'] : [value, '']
}

const Stats = ({ stats }) => {
  if (!Array.isArray(stats) || stats.length === 0) return null

  return (
    // Garis pembatas dibuat dari latar maroon yang terlihat lewat celah 2px antar-sel.
    // flex-wrap + flex-1: baris terakhir yang tidak penuh melebar, sehingga tidak ada sel kosong.
    <dl
      aria-label="Statistik HIMATIKA"
      className="m-0 flex flex-wrap gap-[2px] border-2 border-[#4A070A] bg-[#4A070A] shadow-[4px_4px_0_#4A070A]"
    >
      {stats.map((item, index) => {
        const [number, plus] = splitPlus(item.value)
        return (
          <div
            key={`${index}-${item.label}`}
            className="flex min-w-[140px] flex-1 basis-[calc(50%-1px)] flex-col-reverse justify-end bg-[#F2ECE1] p-5 md:basis-[180px] md:p-6"
          >
            {/* Urutan DOM: label dulu (dt), lalu angka (dd); tampilan dibalik agar angka di atas. */}
            <dt className="mt-3 text-sm leading-snug text-[#4A423E]" style={{ fontFamily: SANS }}>
              {item.label}
            </dt>
            <dd
              className="m-0 text-5xl font-bold leading-none text-[#4A070A] md:text-6xl"
              style={{ fontFamily: SERIF, letterSpacing: '-0.05em' }}
            >
              {number}
              {plus && <span className="text-[#D9782B]">{plus}</span>}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

export default Stats
