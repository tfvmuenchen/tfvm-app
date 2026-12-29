import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ColsLayout } from '@/components/layout/ColsLayout'
import { fetchPage, fetchSite, isNotFound } from '@/lib/cms'
import { toCmsPath, toPublicPath } from '@/lib/paths'

import { AsyncBoundary } from '@/components/errorBoundary/AsyncBoundary'
import { PageContent } from './_components/PageContent'
import { InfoBlock } from '@/components/info-block/InfoBlock'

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
      ...(page.meta_description ? { description: page.meta_description } : {}),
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
  // For `InfoBlock`, which only renders once the page has loaded.
  void fetchSite()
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
      <AsyncBoundary loading="Seite wird geladen …">
        <PageContent promise={promise} />
      </AsyncBoundary>
      <aside>
        <InfoBlock />
      </aside>
    </ColsLayout>
  )
}
