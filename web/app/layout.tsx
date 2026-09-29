import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { SiteNav } from '@/components/layout/SiteNav'
import './globals.css'
import clsx from 'clsx'
import { Footer } from '@/components/layout/footer/Footer'
import { Montserrat, Roboto } from "next/font/google";

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' });
const roboto = Roboto({ subsets: ['latin'], variable: '--font-default' });


export const metadata: Metadata = {
  title: 'TFVM',
  description: 'Tischfussballvereinigung München',
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="de" className={clsx("dark", "h-dvh", "font-sans", montserrat.variable, roboto.variable)}>
      <body className="h-dvh font-default">
        <div className={clsx(
          'flex',
          'flex-col',
          'h-dvh',
          'bg-black',
          'text-xl',
          'text-black',
        )}>
          <header className={clsx(
            'flex',
            'bg-brand',
            'text-xl',
            'text-black',
          )}>
            <Link href="/" className="brand">
              TFVM
            </Link>
            <SiteNav />
          </header>
          <main className={clsx(
            'grow',
            'text-xl',
            'text-white',
          )}>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
