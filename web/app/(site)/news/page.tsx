
import { fetchPosts } from '@/lib/cms'
import { AsyncBoundary } from '@/components/errorBoundary/AsyncBoundary'
import { ListNews } from './_components/ListNews'
import { BasicLayout } from '@/components/layout/ColsLayout'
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
        <AsyncBoundary loading="Beiträge werden geladen …" error={NewsError}>
          <ListNews result={fetchPosts} page={page} />
        </AsyncBoundary>
        {/* <aside>
          <InfoBlock />
        </aside> */}
      </BasicLayout>

    </section>

  )
}


