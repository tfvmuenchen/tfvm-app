import { ColsLayout } from '@/components/layout/ColsLayout'
import Link from 'next/link'

export default function SiteNotFound() {
  return (
    <ColsLayout card={false}>
      <section>
        <p className="status error text-white">Seite nicht gefunden.</p>
        <Link href="/" className="text-brand">
          Zur Startseite
        </Link>
      </section>
    </ColsLayout>
  )
}
