
import { fetchPosts } from '@/lib/cms'
import { loadSiteCopy } from '@/lib/siteCopy'
import { Suspense } from 'react'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { ListNews } from './_components/ListNews'
import { ColsLayout } from '@/components/layout/ColsLayout'
import { InfoBlock } from '@/components/info-block/InfoBlock'
import { NewsError } from './_components/NewsError'
import { NewsHeader } from './_components/NewsHeader'


type NewsPageProps = Readonly<{
  searchParams: Promise<{ page?: string }>
}>

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const [{ page: pageParam }, site] = await Promise.all([searchParams, loadSiteCopy()])
  const page = Math.max(1, Number(pageParam) || 1)

  return (
    <section>
      <ColsLayout>
        <NewsHeader />
      </ColsLayout>
      <ColsLayout>
        <ErrorBoundary fallback={NewsError}>
          <Suspense fallback={<p>Loading News...</p>}>
            <ListNews result={fetchPosts} page={page} title={site.newsTitle} />
          </Suspense>
        </ErrorBoundary>
        <aside>
          <InfoBlock />
        </aside>
      </ColsLayout>

    </section>

  )
}


