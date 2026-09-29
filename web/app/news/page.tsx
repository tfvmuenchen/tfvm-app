
import { fetchPosts } from '@/lib/cms'
import React, { Suspense } from 'react'
import ErrorBoundary from '../../components/ErrorBoundary'
import { NewsLoadError } from "./_components/NewsLoadError"
import { ListNews } from './_components/ListNews'
import { ContentHeader } from '@/components/layout/headers'
import { ColsLayout2x } from '../../components/layout/ColsLayout2x'

type NewsPageProps = Readonly<{
  searchParams: Promise<{ page?: string }>
}>

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  return (
    <section>
      <ContentHeader>
        <h1 className='text-5xl'>Was gibt's Neues?</h1>
      </ContentHeader>
      <ColsLayout2x>
        <ErrorBoundary fallback={NewsLoadError}>
          <Suspense fallback={<p>Loading News...</p>}>
            <ListNews result={fetchPosts} page={page} />
          </Suspense>
        </ErrorBoundary>
        <aside className='lg:w-3xl shrink p-8 my-5 rounded-4xl bg-gray-900'> { /* define a shared class */}
          Aktuelle Neuigkeiten, <br />
          Link zu Kickertool
        </aside>
      </ColsLayout2x>
    </section>
  )
}


