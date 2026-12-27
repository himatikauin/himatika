import useContent from './hooks/useContent'
import { useState, useEffect } from 'react'
import { useLocation, Routes, Route } from 'react-router-dom'
import Shell from './components/Layout'
import { fallbackSettings } from './data/fallback'
import PageIntro from './components/PageIntro'
import Home from './pages/HomePage'
import ProfilePage from './pages/ProfilePage'
import DepartmentPage from './pages/DepartmentPage'
import ExplorePage from './pages/ExplorePage'
import UkbPage from './pages/UkbPage'
import EventPage from './pages/EventPage'
import EventDetail from './pages/EventDetailPage'
import ContactPage from './pages/ContactPage'
import EventDialog from './components/EventDialog'
import AdminApp from './admin/AdminApp'

function Public() {
  const data = useContent()
  const [event, setEvent] = useState(null)
  const location = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])
  if (!data)
    return (
      <Shell settings={fallbackSettings}>
        <PageIntro n="MEMUAT" title="Memuat HIMATIKA…" />
      </Shell>
    )
  const onEvent = (x) => setEvent(x)
  return (
    <Shell settings={data.settings}>
      <Routes>
        <Route path="/" element={<Home data={data} onEvent={onEvent} />} />
        <Route path="/profil" element={<ProfilePage data={data} />} />
        <Route path="/profil/bidang/:slug" element={<DepartmentPage data={data} />} />
        <Route path="/eksplorasi" element={<ExplorePage data={data} />} />
        <Route path="/eksplorasi/ukb/:kode" element={<UkbPage data={data} />} />
        <Route path="/acara" element={<EventPage data={data} onEvent={onEvent} />} />
        <Route path="/acara/:slug" element={<EventDetail onEvent={onEvent} />} />
        <Route path="/kontak" element={<ContactPage settings={data.settings} />} />
        <Route
          path="*"
          element={
            <PageIntro
              n="404"
              title={
                <>
                  Halaman tidak <i>ditemukan.</i>
                </>
              }
            />
          }
        />
      </Routes>
      {event && <EventDialog event={event} onClose={() => setEvent(null)} />}
    </Shell>
  )
}

export default function App() {
  const location = useLocation()
  if (import.meta.env.DEV && location.pathname === '/__local-diagnostics') return null
  return location.pathname.startsWith('/admin') ? <AdminApp /> : <Public />
}
