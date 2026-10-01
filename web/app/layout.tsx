import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { SiteNav } from '@/components/layout/SiteNav'
import './globals.css'
import clsx from 'clsx'
import { Footer } from '@/components/layout/footer/Footer'
import { Montserrat, Roboto } from "next/font/google";
import { ContentHeader, Header } from '@/components/layout/header/headers'
import { Brand } from '@/components/layout/header/brand'
import { BasicLayout } from '@/components/layout/ColsLayout'
import { PageShell } from '@/components/layout/PageShell'
import MainContent from '@/components/layout/MainContent'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' });
const roboto = Roboto({ subsets: ['latin'], variable: '--font-default' });


export const metadata: Metadata = {
  title: 'TFVM',
  description: 'Tischfussballvereinigung München',
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="de" className={clsx("dark", "min-h-dvh", "font-sans", montserrat.variable, roboto.variable)}>
      <body className="min-h-dvh font-default">
        <PageShell>
          {children}
          <Footer />
        </PageShell>
      </body>
    </html>
  )
}
