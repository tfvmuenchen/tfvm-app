import { ArrowUpRight } from 'lucide-react'
import { Card } from '@/components/layout/card/Card'
import { formatDate } from '@/lib/formatDate'
import {
  type InstagramMedia,
  instagramDisplayUrl,
} from '@/lib/instagram'

type InstagramPostCardProps = Readonly<{
  media: InstagramMedia
}>

export function InstagramPostCard({ media }: InstagramPostCardProps) {
  const imageUrl = instagramDisplayUrl(media)
  const caption = media.caption?.trim() ?? ''
  const alt = caption || 'Instagram Beitrag'

  return (
    <Card
      as="article"
      className="my-0 flex h-full flex-col justify-between @container"
    >
      <section>
        <div id={media.id} className="mb-4 aspect-[4/5] overflow-hidden bg-muted">
          {imageUrl ? (
            <a
              href={media.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="block size-full"
            >
              {/* Meta CDN — plain img avoids expanding next/image remotePatterns */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={alt}
                width={720}
                height={900}
                loading="lazy"
                decoding="async"
                className="m-0 block size-full object-contain"
              />
            </a>
          ) : (
            <div className="size-full" aria-hidden />
          )}
        </div>

        <div className="mb-3 text-sm text-muted-foreground">
          <time dateTime={media.timestamp}>{formatDate(media.timestamp)}</time>
        </div>

        {caption ? (
          <p className="line-clamp-4 whitespace-pre-line text-xl">{caption}</p>
        ) : null}
      </section>

      <footer>
        <a
          className="mt-3 flex w-full justify-end"
          href={media.permalink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Zum Instagram-Beitrag"
        >
          <ArrowUpRight className="stroke-background" aria-hidden />
        </a>
      </footer>
    </Card>
  )
}
