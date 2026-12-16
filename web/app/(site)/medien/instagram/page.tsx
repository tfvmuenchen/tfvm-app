import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { AsyncBoundary } from '@/components/errorBoundary/AsyncBoundary'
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
        <div className="mb-5 flex justify-end px-4 text-base md:px-0">
          <Link
            className="flex items-center gap-1 text-brand"
            href="/s/instagram"
          >
            TFVM auf Instagram
            <ArrowUpRight className="stroke-brand" aria-hidden />
          </Link>
        </div>
        <AsyncBoundary loading="Instagram-Beiträge werden geladen …">
          <ListInstagram page={page} />
        </AsyncBoundary>
      </BasicLayout>
    </section>
  )
}
