import { InfoBlock } from '@/components/info-block/InfoBlock'
import { VenueBlock } from '@/components/info-block/VenueBlock'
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

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const site = await loadSiteCopy()

  return (
    <>
      <div
        data-layout="home-mission"
        className="w-full bg-card pt-5 pb-3 mb-16"
      >
        <ColsLayout card={false} className="mb-0">
          <Mission site={site} />
        </ColsLayout>
      </div>
      <ColsLayout card={false}>
        <section>
          <div data-layout="home news" className='flex text-base justify-between items-end mb-5'>
            <SectionTitle className='mb-0 text-white' /*iconColor='bg-black'*/>
              {site.newsTitle}
            </SectionTitle>
            <div>
              <Link
                className='flex text-brand'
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
          <SectionTitle className='text-white' /*iconColor='bg-black'*/>
            {site.communityTitle}
          </SectionTitle>
          <InfoBlock />
          <SectionTitle className='mt-8 text-white'>Wir sind hier</SectionTitle>
          <VenueBlock />
        </aside>
      </ColsLayout>
    </>
  )
}
