import Eyebrow from './Eyebrow'
import { RichText } from '../lib/richText'

export default function PageIntro({ n, title, text }) {
  return (
    <section className="page-intro container">
      <Eyebrow n={n}>HIMATIKA UIN SGD BANDUNG</Eyebrow>
      <h1>{title}</h1>
      {text && <RichText text={text} />}
    </section>
  )
}
