import { cache } from 'react'
import type { Paginated } from '@/types/post'

const graphVersion = 'v22.0'
const mediaFields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'
/** Always request this many so homepage and the feed share one Next fetch cache entry. */
const graphFetchLimit = 50
/** Listing page window — derived in memory from the cached Graph payload. */
const listPerPage = 12
/** 30 minutes — same window as the Laravel Cache::remember sample in the note. */
const revalidateSeconds = 1800

export type InstagramMediaType = 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM' | string

export type InstagramMedia = Readonly<{
  id: string
  caption?: string
  media_type: InstagramMediaType
  media_url?: string
  thumbnail_url?: string
  permalink: string
  timestamp: string
}>

type InstagramMediaResponse = Readonly<{
  data?: InstagramMedia[]
}>

type FetchInstagramMediaOptions = Readonly<{
  limit?: number
}>

/** Prefer thumbnail for video/carousel when Graph provides one; otherwise media_url. */
export function instagramDisplayUrl(media: InstagramMedia): string | undefined {
  if (
    (media.media_type === 'VIDEO' || media.media_type === 'CAROUSEL_ALBUM') &&
    media.thumbnail_url
  ) {
    return media.thumbnail_url
  }
  return media.media_url ?? media.thumbnail_url
}

/**
 * Graph fetch is always `limit=50` so every caller hits the same Data Cache key.
 * `cache()` dedupes within a single render tree.
 */
const fetchInstagramMediaCached = cache(async (): Promise<InstagramMedia[]> => {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  const userId = process.env.INSTAGRAM_USER_ID

  if (!token || !userId) {
    return []
  }

  const params = new URLSearchParams({
    fields: mediaFields,
    limit: String(graphFetchLimit),
  })

  try {
    const response = await fetch(
      `https://graph.facebook.com/${graphVersion}/${encodeURIComponent(userId)}/media?${params}`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        next: { revalidate: revalidateSeconds },
      },
    )

    if (!response.ok) {
      return []
    }

    const body = (await response.json()) as InstagramMediaResponse
    return body.data ?? []
  } catch {
    return []
  }
})

/** Slice of the shared Graph payload; does not change the cached request. */
export async function fetchInstagramMedia({
  limit = graphFetchLimit,
}: FetchInstagramMediaOptions = {}): Promise<InstagramMedia[]> {
  const media = await fetchInstagramMediaCached()
  return media.slice(0, limit)
}

/**
 * Sort newest-first and window into a Laravel-shaped `Paginated` result.
 * Page slices are not cached — only the Graph fetch is.
 */
export function paginateInstagramMedia(
  media: InstagramMedia[],
  pageParam?: string | number,
  path = '/medien/instagram',
): Paginated<InstagramMedia> {
  const currentPage = Math.max(1, Number(pageParam) || 1)
  const sorted = [...media].sort(
    (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp),
  )
  const total = sorted.length
  const lastPage = Math.max(1, Math.ceil(total / listPerPage))
  const start = (currentPage - 1) * listPerPage
  const data = sorted.slice(start, start + listPerPage)
  const empty = data.length === 0

  const pageUrl = (n: number) => (n <= 1 ? path : `${path}?page=${n}`)

  return {
    data,
    links: {
      first: pageUrl(1),
      last: pageUrl(lastPage),
      prev: currentPage > 1 ? pageUrl(currentPage - 1) : null,
      next: currentPage < lastPage ? pageUrl(currentPage + 1) : null,
    },
    meta: {
      path,
      per_page: listPerPage,
      total,
      current_page: currentPage,
      last_page: lastPage,
      from: empty ? null : start + 1,
      to: empty ? null : start + data.length,
    },
  }
}
