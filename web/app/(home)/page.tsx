import { InfoBlock } from '@/components/info-block/InfoBlock'
import { BasicLayout, ColsLayout } from '@/components/layout/ColsLayout'
import Link from 'next/link'
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import { fetchPosts } from '@/lib/cms'
import { Suspense } from 'react'
import { ListNews } from '@/app/(site)/news/_components/ListNews'
import { LoadError } from '@/components/errorBoundary/LoadError'
import { SectionTitle } from '@/components/ui/section-title'
import Image from 'next/image'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <div
        data-layout="home-club-credo"
        className="w-full bg-card-dark pt-10 pb-5 mb-16"
      >
        <ColsLayout card={false} className="mb-0">
          <section>
            <SectionTitle>
              Unsere Leidenschaft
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
                <h2 className="mt-0 font-brand">Tischfußball ist Sport.</h2>
                <p className='font-brand font-medium text-2xl mt-5 mb-16'>
                  Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.
                </p>

              </article>

            </section>
          </section>
        </ColsLayout>
      </div>
      <ColsLayout card={false}>
        <section>
          <ErrorBoundary fallback={LoadError}>
            <Suspense fallback={<p>Loading News...</p>}>
              <ListNews result={fetchPosts} page={1} perPage={3} showPagination={false} tag='h2' />
              <p
                className='block text-right'
              >
                Weitere Beiträge unter {" "}
                <Link
                  href={'/news/'}
                >
                  News
                </Link>

              </p>
            </Suspense>
          </ErrorBoundary>
        </section>
        <aside>
          <SectionTitle>
            Gemeinsam am Tisch
          </SectionTitle>
          <InfoBlock />
        </aside>
      </ColsLayout>
    </>
  )
}
