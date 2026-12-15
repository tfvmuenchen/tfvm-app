import type { Metadata } from 'next'
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { LoadError } from '@/components/errorBoundary/LoadError'
import { BasicLayout } from '@/components/layout/ColsLayout'
import { fetchPage, isNotFound } from '@/lib/cms'
import { toCmsPath, toPublicPath } from '@/lib/paths'
import { ListInstagram } from './_components/ListInstagram'

const path = '/medien/instagram'

type InstagramPageProps = Readonly<{
  searchParams: Promise<{ page?: string }>
}>

export async function generateMetadata(): Promise<Metadata> {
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

    return { title: 'Instagram' }
  }
}

export default async function InstagramPage({ searchParams }: InstagramPageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  return (
    <section data-layout="instagram">
      <BasicLayout card={false}>
        <ErrorBoundary fallback={LoadError}>
          <Suspense fallback={<p>Loading Instagram...</p>}>
            <ListInstagram page={page} />
          </Suspense>
        </ErrorBoundary>
      </BasicLayout>
    </section>
  )
}
