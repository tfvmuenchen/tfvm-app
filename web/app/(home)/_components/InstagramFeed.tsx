import Link from 'next/link'
import { FaInstagram } from 'react-icons/fa'
import { ArrowUpRight } from 'lucide-react'
import { Card } from '@/components/layout/card/Card'
import { SectionTitle } from '@/components/ui/section-title'
import {
  fetchInstagramMedia,
  instagramDisplayUrl,
} from '@/lib/instagram'

const previewLimit = 4

export async function InstagramFeed() {
  const posts = (await fetchInstagramMedia({ limit: previewLimit })).filter(
    (media) => Boolean(instagramDisplayUrl(media)),
  )

  if (posts.length === 0) {
    return null
  }

  return (
    <section data-layout="home instagram" className="@container">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 text-base">
        <SectionTitle className="mb-0 px-4 text-white md:px-0">
          <span className="inline-flex items-center gap-3">
            Neues von den Stangen
            <FaInstagram
              aria-hidden
              className="size-5 shrink-0 text-current opacity-70 sm:size-6"
            />
          </span>
        </SectionTitle>
        {/* Align with SectionTitle text (dash w-8 + gap-4) */}
        <div className="ps-12">
          <Link
            className="flex items-center gap-1 text-brand"
            href="/medien/instagram"
          >
            Weitere Beiträge <ArrowUpRight className="stroke-brand" />
          </Link>
        </div>
      </div>

      <ul className="grid min-w-0 grid-cols-1 gap-5 @[40rem]:grid-cols-2"
      >
        {posts.map((media) => {
          const imageUrl = instagramDisplayUrl(media)
          if (!imageUrl) {
            return null
          }

          const alt = media.caption?.trim() || 'Instagram Beitrag'

          return (
            <li key={media.id} className="min-w-0">
              <Card variant="media">
                {/* Meta CDN — plain img avoids expanding next/image remotePatterns */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt={alt}
                  width={720}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="m-0 block aspect-[3/2] w-full object-cover object-[50%_25%]"
                />
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
