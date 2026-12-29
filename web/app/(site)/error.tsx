'use client'

import { ColsLayout } from '@/components/layout/ColsLayout'
import Link from 'next/link'

/** For example when the CMS is unreachable and the page is not cached. */
export default function SiteError() {
  return (
    <ColsLayout card={false}>
      <section>
        <p className="status error text-white">
          Diese Seite kann gerade nicht geladen werden. Bitte versuche es später noch einmal.
        </p>
        <Link href="/" className="text-brand">
          Zur Startseite
        </Link>
      </section>
    </ColsLayout>
  )
}
