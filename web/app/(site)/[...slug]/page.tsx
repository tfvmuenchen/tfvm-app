import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ColsLayout, } from '@/components/layout/ColsLayout'
import { fetchPage, isNotFound } from '@/lib/cms'
import { toCmsPath, toPublicPath } from '@/lib/paths'

import { Suspense } from 'react'
import { LoadError } from '@/components/errorBoundary/LoadError'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { PageContent } from './_components/PageContent'
import { InfoBlock } from '@/components/info-block/InfoBlock'

export const dynamic = 'force-dynamic'

type CmsPageProps = Readonly<{
  params: Promise<{ slug: string[] }>
}>

function requestPath(slug: string[]) {
  return `/${slug.join('/')}`
}

export async function generateMetadata({ params }: CmsPageProps): Promise<Metadata> {
  const { slug } = await params
  const path = requestPath(slug)

  try {
    const { data: page } = await fetchPage(toCmsPath(path))
    return {
      title: page.meta_title || page.title,
      description: page.meta_description ?? undefined,
      alternates: { canonical: toPublicPath(path) },
    }
  } catch (error) {
    if (isNotFound(error)) {
      notFound()
    }

    return { title: { absolute: 'TFVM' } }
  }
}

export default async function CmsPageRoute({ params }: CmsPageProps) {
  const { slug } = await params
  const promise = fetchPage(toCmsPath(requestPath(slug)))

  // Todo: is this still needed
  try {
    await promise
  } catch (error) {
    if (isNotFound(error)) {
      notFound()
    }

    throw error
  }

  return (
    <ColsLayout card={false}>
      <ErrorBoundary fallback={LoadError}>
        <Suspense fallback={<p>Loading Page...</p>}>
          <PageContent promise={promise} />
        </Suspense>
      </ErrorBoundary>
      <aside>
        <InfoBlock />
      </aside>
    </ColsLayout>
  )
}

