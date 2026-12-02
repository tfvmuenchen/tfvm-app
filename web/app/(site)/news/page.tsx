
import { fetchPosts } from '@/lib/cms'
import { Suspense } from 'react'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { ListNews } from './_components/ListNews'
import { BasicLayout, ColsLayout } from '@/components/layout/ColsLayout'
import { InfoBlock } from '@/components/info-block/InfoBlock'
import { NewsError } from './_components/NewsError'


type NewsPageProps = Readonly<{
  searchParams: Promise<{ page?: string }>
}>

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  return (
    <section data-layout="news">
      <BasicLayout card={false}>
        <ErrorBoundary fallback={NewsError}>
          <Suspense fallback={<p>Loading News...</p>}>
            <ListNews result={fetchPosts} page={page} />
          </Suspense>
        </ErrorBoundary>
        {/* <aside>
          <InfoBlock />
        </aside> */}
      </BasicLayout>

    </section>

  )
}


