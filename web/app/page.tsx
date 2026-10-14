import { InfoBlock } from '@/components/info-block/InfoBlock'
import { Card } from '@/components/layout/card/Card'
import { ColsLayout } from '@/components/layout/ColsLayout'
import { Brand } from '@/components/layout/header/Brand'
import Link from 'next/link'
import { Header } from '@/components/layout/header/Headers'
import MainContent from '@/components/layout/MainContent'
import { Footer } from '@/components/layout/footer/Footer'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { fetchPosts } from '@/lib/cms'
import { Suspense } from 'react'
import { ListNews } from './news/_components/ListNews'
import { LoadError } from '../components/errorBoundary/LoadError'
import { NewsHeader } from './news/page'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <Header >
        <Brand />
      </Header>
      <MainContent>
        <ColsLayout>
          <section>
            <Card>
              <p>
                Dies ist die Next.js-Vorschau. Die öffentliche Website läuft weiter über
                das October-Theme, bis der Umstieg erfolgt.
              </p>
            </Card>
            <ErrorBoundary fallback={LoadError}>
              <Suspense fallback={<p>Loading News...</p>}>
                <NewsHeader as="h2" />
                <ListNews result={fetchPosts} page={1} perPage={3} showPagination={false} />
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
            <InfoBlock />
          </aside>
        </ColsLayout>
      </MainContent>
      <Footer />
    </>
  )
}
