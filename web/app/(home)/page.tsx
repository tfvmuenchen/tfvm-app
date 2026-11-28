import { InfoBlock } from '@/components/info-block/InfoBlock'
import { ColsLayout } from '@/components/layout/ColsLayout'
import Link from 'next/link'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { fetchPosts } from '@/lib/cms'
import { withLineBreaks } from '@/lib/lineBreaks'
import { loadSiteCopy } from '@/lib/siteCopy'
import { Suspense } from 'react'
import { ListNews } from '@/app/(site)/news/_components/ListNews'
import { LoadError } from '@/components/errorBoundary/LoadError'
import { SectionTitle } from '@/components/ui/section-title'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const site = await loadSiteCopy()

  return (
    <>
      <div
        data-layout="home-club-credo"
        className="w-full bg-background-light pt-10 pb-5 mb-16"
      >
        <ColsLayout card={false} className="mb-0">
          <section>
            <SectionTitle iconColor='bg-black'>
              {site.missionTitle}
            </SectionTitle>
            <section className="flex gap-16 items-center-safe">
              <Image
                src={"/assets/images/tfvm-logo.svg"}
                alt="Logo des TFV München"
                width={0}
                height={0}
                sizes="(min-width: 1024px) 50, 100"
                style={{ width: "160px", height: "auto", margin: "0", marginTop: "-30px" }}
              />
              <article>
                <h2 className="mt-0 font-brand">{site.missionHeadline}</h2>
                <p className='font-brand font-medium text-2xl mt-5 mb-16'>
                  {withLineBreaks(site.missionDescription)}
                </p>

              </article>

            </section>
          </section>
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
                className='flex text-white'
                href={'/news/'}
              >
                Weitere Beiträge unter News <ArrowUpRight className="stroke-brand" />
              </Link>
            </div>
          </div>

          <ErrorBoundary fallback={LoadError}>
            <Suspense fallback={<p>Loading News...</p>}>
              <ListNews result={fetchPosts} page={1} perPage={3} showPagination={false} tag='h2' />
            </Suspense>
          </ErrorBoundary>
        </section>
        <aside>
          <SectionTitle className='text-white' /*iconColor='bg-black'*/>
            {site.communityTitle}
          </SectionTitle>
          <InfoBlock />
        </aside>
      </ColsLayout>
    </>
  )
}
