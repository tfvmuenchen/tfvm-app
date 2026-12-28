import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import { cn } from 'cn'
import { Barlow_Condensed, Roboto } from 'next/font/google'
import { OffcanvasStateProvider } from '@/components/layout/offcanvas/OffcanvasStateProvider'
import { OffcanvasFrame } from '@/components/layout/offcanvas/OffcanvasFrame'
import { OffcanvasMain } from '@/components/layout/offcanvas/OffcanvasMain'
import { SiteNav } from '@/components/navigation/SiteNav'
import { NavigationOffcanvas } from '@/components/navigation/NavigationOffcanvas'

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-barlow-condensed',
})
const roboto = Roboto({ subsets: ['latin'], variable: '--font-roboto' })

/**
 * Every route renders at request time, so `next build` never calls the CMS and the
 * image carries no CMS content. CMS responses are still reused through the Data Cache
 * (`revalidate` in `lib/cms.ts`), which `force-dynamic` does not bypass.
 */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: {
    default: 'TFVM',
    template: 'TFVM | %s',
  },
  description: 'Tischfussballvereinigung München',
  icons: {
    icon: [
      { url: '/assets/images/tfvm-logo.svg', type: 'image/svg+xml' },
      { url: '/assets/images/tfvm-logo.png', type: 'image/png' },
    ],
  },
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="de"
      className={cn('dark', 'min-h-dvh', 'font-sans', barlowCondensed.variable, roboto.variable)}
    >
      <body className="min-h-dvh bg-background text-foreground">
        <OffcanvasStateProvider>
          <OffcanvasFrame>
            <>
              <NavigationOffcanvas>
                <SiteNav mobile={true} />
              </NavigationOffcanvas>
              <OffcanvasMain>{children}</OffcanvasMain>
            </>
          </OffcanvasFrame>
        </OffcanvasStateProvider>
        {process.env.NODE_ENV === 'development' && (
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
