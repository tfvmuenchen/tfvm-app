import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ColsLayout } from '@/components/layout/ColsLayout'
import { fetchPage, isNotFound } from '@/lib/cms'

import { Suspense } from 'react'
import { LoadError } from '@/components/errorBoundary/LoadError'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { PageContent } from './_components/PageContent'

export const dynamic = 'force-dynamic'

type CmsPageProps = Readonly<{
  params: Promise<{ slug: string[] }>
}>

export async function generateMetadata({ params }: CmsPageProps): Promise<Metadata> {
  const { slug } = await params

  try {
    const { data: page } = await fetchPage(slug.join('/'))
    return {
      title: page.meta_title || page.title,
      description: page.meta_description ?? undefined,
    }
  } catch (error) {
    if (isNotFound(error)) {
      notFound()
    }

    return { title: 'TFVM' }
  }
}

export default async function CmsPageRoute({ params }: CmsPageProps) {
  const { slug } = await params
  const path = slug.join('/')
  const promise = fetchPage(path)

  try {
    await promise
  } catch (error) {
    if (isNotFound(error)) {
      notFound()
    }

    throw error
  }

  return (
    <ColsLayout>
      <ErrorBoundary fallback={LoadError}>
        <Suspense fallback={<p>Loading Page...</p>}>
          <PageContent promise={promise} />
        </Suspense>
      </ErrorBoundary>
    </ColsLayout>
  )
}

