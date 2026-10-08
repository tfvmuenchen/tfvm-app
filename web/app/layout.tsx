import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import clsx from 'clsx'
import { Montserrat, Roboto } from "next/font/google";
import { PageShell } from '@/components/layout/PageShell'
import { OffcanvasStateProvider } from '@/components/layout/offcanvas/OffcanvasStateProvider'
import { OffcanvasFrame } from '@/components/layout/offcanvas/OffcanvasFrame'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' });
const roboto = Roboto({ subsets: ['latin'], variable: '--font-roboto' });


export const metadata: Metadata = {
  title: 'TFVM',
  description: 'Tischfussballvereinigung München',
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="de" className={clsx("dark", "min-h-dvh", "font-sans", montserrat.variable, roboto.variable)}>
      <body className="min-h-dvh">
        <OffcanvasStateProvider>
          <OffcanvasFrame>
            <PageShell>
              {children}
            </PageShell>
          </OffcanvasFrame>
        </OffcanvasStateProvider>
        {process.env.NODE_ENV === "development" && (
          <div className="fixed bottom-2 right-2 z-9999 rounded border-brand bg-black px-2 py-1 text-md text-white">
            <span className="sm:hidden">base</span>
            <span className="hidden sm:inline md:hidden">sm</span>
            <span className="hidden md:inline lg:hidden">md</span>
            <span className="hidden lg:inline xl:hidden">lg</span>
            <span className="hidden xl:inline 2xl:hidden">xl</span>
            <span className="hidden 2xl:inline">2xl</span>
          </div>
        )}

      </body>
    </html>
  )
}
