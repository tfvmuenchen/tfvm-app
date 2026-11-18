import { InfoBlock } from '@/components/info-block/InfoBlock'
import { ColsLayout } from '@/components/layout/ColsLayout'
import Link from 'next/link'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { fetchPosts } from '@/lib/cms'
import { Suspense } from 'react'
import { ListNews } from '@/app/(site)/news/_components/ListNews'
import { LoadError } from '@/components/errorBoundary/LoadError'
import { SectionTitle } from '@/components/ui/section-title'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <ColsLayout card={false}>
        <section>
          <SectionTitle>
            Unsere Leidenschaft
          </SectionTitle>
          <p className='font-brand font-medium text-3xl mb-16'>
            Tischfußball ist Sport.<br />
            Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.
            {/* Willkommen auf der offiziellen Seite<br />
          der Tischfussballvereinigung<br />
          München e.V. */}
          </p>
        </section>

      </ColsLayout>
      <ColsLayout card={false}>
        <section>
          <ErrorBoundary fallback={LoadError}>
            <Suspense fallback={<p>Loading News...</p>}>
              <ListNews result={fetchPosts} page={1} perPage={3} showPagination={false} tag='h2' />
              <p
                className='block text-right'
              >
                Weitere Beiträge unter {" "}
                <Link
                  href={'/news/'}
                >
                  News
                </Link>

              </p>
            </Suspense>
          </ErrorBoundary>
        </section>
        <aside>
          <SectionTitle>
            Gemeinsam am Tisch
          </SectionTitle>
          <InfoBlock />
        </aside>
      </ColsLayout>
    </>
  )
}
