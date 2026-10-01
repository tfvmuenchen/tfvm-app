'use client'

import clsx from 'clsx';
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type SiteNavProps = Readonly<{
  className?: string;
  sticky?: boolean;
}>

export function SiteNav({ className, sticky = false }: SiteNavProps) {
  const pathname = usePathname()
  const css = className
  return (
    <nav className={clsx(
      "flex",
      "gap-16",
      "text-2xl",
      sticky && 'sticky top-0 z-10',
    )}>
      <Link href="/" className={pathname === '/' ? 'active' : undefined}>
        Start
      </Link>
      <Link
        href="/news"
        className={clsx(
          pathname === '/news' || pathname.startsWith('/news/') ? 'active' : undefined,
          css,
        )}
      >
        News
      </Link>
    </nav>
  )
}
