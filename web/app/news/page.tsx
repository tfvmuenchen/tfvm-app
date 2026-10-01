
import { fetchPosts } from '@/lib/cms'
import React, { Suspense } from 'react'
import ErrorBoundary from '@/components/ErrorBoundary'
import { NewsLoadError } from "./_components/NewsLoadError"
import { ListNews } from './_components/ListNews'
import { ColsLayout } from '@/components/layout/ColsLayout'
import { InfoBlock } from '@/components/info-block/InfoBlock'


type NewsPageProps = Readonly<{
  searchParams: Promise<{ page?: string }>
}>


export function NewsHeader() {
  return (
    <h1>Was gibt's Neues?</h1>
  )
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  return (

    <ColsLayout>
      <ErrorBoundary fallback={NewsLoadError}>
        <Suspense fallback={<p>Loading News...</p>}>
          <ListNews result={fetchPosts} page={page} />
        </Suspense>
      </ErrorBoundary>
      <aside>
        <InfoBlock />
      </aside>
    </ColsLayout>

  )
}


