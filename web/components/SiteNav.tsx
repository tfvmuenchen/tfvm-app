'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function SiteNav() {
  const pathname = usePathname()

  return (
    <nav>
      <Link href="/" className={pathname === '/' ? 'active' : undefined}>
        Start
      </Link>
      <Link
        href="/news"
        className={pathname === '/news' || pathname.startsWith('/news/') ? 'active' : undefined}
      >
        News
      </Link>
    </nav>
  )
}
