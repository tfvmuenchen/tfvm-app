import { ColsLayout } from '@/components/layout/ColsLayout'
import Link from 'next/link'

export default function SiteNotFound() {
  return (
    <ColsLayout card={false}>
      <section>
        <p className="status error">Seite nicht gefunden.</p>
        <Link href="/">Zur Startseite</Link>
      </section>
    </ColsLayout>
  )
}
