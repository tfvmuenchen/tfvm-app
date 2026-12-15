import { InfoBlock } from '@/components/info-block/InfoBlock'
import { VenueBlock } from '@/components/venue-block/VenueBlock'
import { ColsLayout } from '@/components/layout/ColsLayout'
import Link from 'next/link'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { fetchPosts } from '@/lib/cms'
import { loadSiteCopy } from '@/lib/siteCopy'
import { Suspense } from 'react'
import { ListNews } from '@/app/(site)/news/_components/ListNews'
import { LoadError } from '@/components/errorBoundary/LoadError'
import { SectionTitle } from '@/components/ui/section-title'
import { ArrowUpRight } from 'lucide-react'
import { Mission } from './_components/mission'
import { InstagramFeed } from './_components/InstagramFeed'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const site = await loadSiteCopy()

  return (
    <>
      <div
        data-layout="home-mission"
        className="w-full bg-card pt-5 pb-3 mb-16"
      >
        <ColsLayout card={false} className="mb-0 px-4">
          <Mission site={site} />
        </ColsLayout>
      </div>
      <ColsLayout card={false} className='px-0 sm:px-4 md:px-16'>
        <section>
          <ErrorBoundary fallback={LoadError}>
            <Suspense fallback={<p>Loading Instagram...</p>}>
              <InstagramFeed />
            </Suspense>
          </ErrorBoundary>

          <div
            data-layout="home news"
            className='mt-8 mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 text-base'
          >
            <SectionTitle className='mb-0 text-white px-4 md:px-0'>
              {site.newsTitle}
            </SectionTitle>
            {/* Align with SectionTitle text (dash w-8 + gap-4) */}
            <div className='ps-12'>
              <Link
                className='flex items-center gap-1 text-brand'
                href={'/news/'}
              >
                Weitere Beiträge unter News <ArrowUpRight className="stroke-brand" />
              </Link>
            </div>
          </div>

          <ErrorBoundary fallback={LoadError}>
            <Suspense fallback={<p>Loading News...</p>}>
              <ListNews result={fetchPosts} page={1} perPage={4} showPagination={false} tag='h2' home />
            </Suspense>
          </ErrorBoundary>
        </section>
        <aside>
          <SectionTitle className='text-white  px-4 md:px-0'>
            {site.communityTitle}
          </SectionTitle>
          <InfoBlock />
          <SectionTitle className='mt-8 text-white  px-4 md:px-0'>{site.venueTitle}</SectionTitle>
          <VenueBlock />
        </aside>
      </ColsLayout>
    </>
  )
}
