import { MediaPreviewCard } from '@/components/layout/card/MediaPreviewCard'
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
    <div className="@container">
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
              <MediaPreviewCard
                href={`/medien/instagram#${media.id}`}
                imageUrl={imageUrl}
                alt={alt}
              />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
