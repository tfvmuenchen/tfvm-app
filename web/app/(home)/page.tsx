import { InfoBlock } from '@/components/info-block/InfoBlock'
import { VenueBlock } from '@/components/venue-block/VenueBlock'
import { BasicLayout, ColsLayout } from '@/components/layout/ColsLayout'
import Link from 'next/link'
import { AsyncBoundary } from '@/components/errorBoundary/AsyncBoundary'
import { fetchPosts, fetchSite } from '@/lib/cms'
import { ListNews } from '@/app/(site)/news/_components/ListNews'
import { SectionTitle } from '@/components/ui/section-title'
import { ArrowRight } from 'lucide-react'
import { FaInstagram } from 'react-icons/fa'
import { cn } from 'cn'
import { Mission } from './_components/mission'
import { InstagramFeed } from './_components/InstagramFeed'

const headerRowCss = 'mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 text-base'
const titleCss = 'text-white'
/** Align with SectionTitle text (dash w-8 + gap-4) */
const moreLinkWrapCss = 'ps-12'
const moreLinkCss = 'flex items-center gap-1 text-brand'

export default async function HomePage() {
  const site = await fetchSite()

  const hasMission =
    site !== null &&
    [site.missionTitle, site.missionHeadline, site.missionDescription].some(Boolean)
  const hasInfo = site !== null && (site.infoQrCodes.length > 0 || site.infoLinks.length > 0)
  const hasVenue =
    site !== null &&
    (site.venueAddress !== '' || (site.venueLatitude !== null && site.venueLongitude !== null))

  return (
    <>
      {site === null && (
        <BasicLayout className="px-4 py-8">
          <p className="status error text-white">
            Einige Inhalte der Startseite sind gerade nicht verfügbar. Bitte versuche es später noch
            einmal.
          </p>
        </BasicLayout>
      )}
      {hasMission && (
        <div data-layout="home:mission" className="w-full bg-card pt-5 pb-3 mb-16">
          <ColsLayout card={false} className="mb-0 px-4">
            <Mission
              title={site.missionTitle}
              headline={site.missionHeadline}
              description={site.missionDescription}
            />
          </ColsLayout>
        </div>
      )}
      <ColsLayout card={false} className="px-4">
        <section>
          <div data-layout="home:instagram" className={headerRowCss}>
            {site?.instagramTitle && (
              <SectionTitle className={cn('mb-0', titleCss)}>
                <span className="inline-flex items-center gap-3">
                  {site.instagramTitle}
                  <FaInstagram
                    aria-hidden
                    className="size-5 shrink-0 text-current opacity-70 sm:size-6"
                  />
                </span>
              </SectionTitle>
            )}
            <div className={moreLinkWrapCss}>
              <Link className={moreLinkCss} href="/medien/instagram">
                Weitere Beiträge <ArrowRight className="stroke-brand" />
              </Link>
            </div>
          </div>

          <AsyncBoundary loading="Instagram-Beiträge werden geladen …">
            <InstagramFeed />
          </AsyncBoundary>

          <div data-layout="home:news" className={cn('mt-8', headerRowCss)}>
            {site?.newsTitle && (
              <SectionTitle className={cn('mb-0', titleCss)}>{site.newsTitle}</SectionTitle>
            )}
            <div className={moreLinkWrapCss}>
              <Link className={moreLinkCss} href="/news">
                Weitere Beiträge unter News <ArrowRight className="stroke-brand" />
              </Link>
            </div>
          </div>

          <AsyncBoundary loading="Beiträge werden geladen …">
            <ListNews result={fetchPosts} page={1} perPage={4} showPagination={false} tag="h2" />
          </AsyncBoundary>
        </section>
        <aside>
          {hasInfo && (
            <>
              {site.communityTitle && (
                <SectionTitle className={titleCss}>{site.communityTitle}</SectionTitle>
              )}
              <InfoBlock />
            </>
          )}
          {hasVenue && (
            <>
              {site.venueTitle && (
                <SectionTitle className={cn('mt-8', titleCss)}>{site.venueTitle}</SectionTitle>
              )}
              <VenueBlock />
            </>
          )}
        </aside>
      </ColsLayout>
    </>
  )
}
