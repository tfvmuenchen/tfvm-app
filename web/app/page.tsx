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
        <Brand nolong />
      </Header>
      <MainContent>
        <ColsLayout>
          <section>
            <h1 className='font-bold text-4xl mt-0'>
              Tischfussball aus der Landeshauptstadt
            </h1>
            <p className='font-brand font-medium text-3xl mb-16'>
              Willkommen auf der offiziellen Seite
              der Tischfussballvereinigung München e.V.
            </p>


            <ErrorBoundary fallback={LoadError}>
              <Suspense fallback={<p>Loading News...</p>}>
                <NewsHeader as="h2" className='text-2xl' />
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
