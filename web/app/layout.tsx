import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { SiteNav } from '@/components/SiteNav'
import './globals.css'

export const metadata: Metadata = {
  title: 'TFVM',
  description: 'Tischfussballvereinigung München',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <body>
        <div className="app">
          <header className="site-header">
            <Link href="/" className="brand">
              TFVM
            </Link>
            <SiteNav />
          </header>
          <main>{children}</main>
          <footer className="site-footer">
            Tischfussballvereinigung München — Frontend-Vorschau
          </footer>
        </div>
      </body>
    </html>
  )
}
