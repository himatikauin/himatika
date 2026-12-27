import Header from './Navbar'
import Footer from './Footer'

export default function Shell({ children, settings }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer settings={settings} />
    </>
  )
}
