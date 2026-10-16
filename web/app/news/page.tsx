
import { fetchPosts } from '@/lib/cms'
import React, { Suspense } from 'react'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { ListNews } from './_components/ListNews'
import { ColsLayout } from '@/components/layout/ColsLayout'
import { InfoBlock } from '@/components/info-block/InfoBlock'
import { NewsError } from './_components/NewsError'
import { Section } from 'lucide-react'


type NewsPageProps = Readonly<{
  searchParams: Promise<{ page?: string }>
}>

type NewsHeaderProps = Readonly<{
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
}>

export function NewsHeader({ as: Tag = 'h1', className: css }: NewsHeaderProps) {
  return (
    <Tag className={css}>Was gibt's Neues?</Tag>
  )
}



export default async function NewsPage({ searchParams }: NewsPageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  return (
    <section>
      <ColsLayout>
        <NewsHeader />
      </ColsLayout>
      <ColsLayout>
        <ErrorBoundary fallback={NewsError}>
          <Suspense fallback={<p>Loading News...</p>}>
            <ListNews result={fetchPosts} page={page} />
          </Suspense>
        </ErrorBoundary>
        <aside>
          <InfoBlock />
        </aside>
      </ColsLayout>

    </section>

  )
}


