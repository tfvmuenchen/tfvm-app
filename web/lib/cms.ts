import { cache } from 'react'
import { CmsPage } from '@/types/page'
import type { SiteCopy, SiteLink } from '@/types/site'
import type { NavItem } from '../components/navigation/navigation'
import type { Paginated, PostDetail, PostListItem } from '../types/post'

const cmsOrigin = process.env.CMS_ORIGIN ?? 'http://localhost:8080'

class CmsRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

type RequestOptions = Readonly<{
  /** Seconds to reuse the response across requests. Omitted means never. */
  revalidate?: number
}>

async function request<T>(path: string, { revalidate }: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${cmsOrigin}${path}`, {
    headers: { Accept: 'application/json' },
    ...(revalidate === undefined ? { cache: 'no-store' as const } : { next: { revalidate } }),
  })

  if (!response.ok) {
    throw new CmsRequestError(`API request failed (${response.status})`, response.status)
  }

  return response.json() as Promise<T>
}

export function isNotFound(error: unknown) {
  return error instanceof CmsRequestError && error.status === 404
}

/**
 * Responses are read from the Data Cache instead of per request. The menu changes only with
 * a deployment; site settings, posts and pages are edited in the CMS.
 */
const shellRevalidate = 60
const contentRevalidate = 60

/** `cache()` so a render attempt that builds a new promise does not refetch. */
export const fetchPosts = cache((page = 1, perPage = 10) => {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  return request<Paginated<PostListItem>>(`/api/v1/posts?${params}`, {
    revalidate: contentRevalidate,
  })
})

/** `cache()` so `generateMetadata` and the page itself share one request. */
export const fetchPost = cache((slug: string) =>
  request<{ data: PostDetail }>(`/api/v1/posts/${encodeURIComponent(slug)}`, {
    revalidate: contentRevalidate,
  }),
)

export const fetchNavigation = cache(() =>
  request<{ data: NavItem[] }>('/api/v1/navigation', { revalidate: shellRevalidate }),
)

const siteTextFields = [
  'missionTitle',
  'missionHeadline',
  'missionDescription',
  'instagramTitle',
  'newsTitle',
  'communityTitle',
  'venueTitle',
  'venueAddress',
] as const satisfies readonly (keyof SiteCopy)[]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isSiteLink(value: unknown): value is SiteLink {
  return isRecord(value) && typeof value.title === 'string' && typeof value.url === 'string'
}

/** The response before its coordinates are checked. */
type RawSiteCopy = Omit<SiteCopy, 'venueLatitude' | 'venueLongitude'> & Record<string, unknown>

/** Checks texts and link lists. The coordinates are checked separately in `fetchSite()`. */
function isRawSiteCopy(value: unknown): value is RawSiteCopy {
  return (
    isRecord(value) &&
    siteTextFields.every((field) => typeof value[field] === 'string') &&
    [value.infoQrCodes, value.infoLinks].every(
      (links) => Array.isArray(links) && links.every(isSiteLink),
    )
  )
}

/** `null` unless the value is a usable position. MapLibre throws on an invalid one. */
function coordinate(value: unknown, limit: number) {
  return typeof value === 'number' && Math.abs(value) <= limit ? value : null
}

/**
 * `null` means there is no usable response. An empty field in a response is the editor's
 * choice. Never rejects, so a route can start the request early without awaiting it.
 */
export const fetchSite = cache(async (): Promise<SiteCopy | null> => {
  try {
    const { data } = await request<{ data: unknown }>('/api/v1/site', {
      revalidate: shellRevalidate,
    })
    if (!isRawSiteCopy(data)) {
      throw new Error('Unexpected /api/v1/site response')
    }

    // An invalid coordinate leaves out only the map; the rest of the response stays.
    return {
      ...data,
      venueLatitude: coordinate(data.venueLatitude, 90),
      venueLongitude: coordinate(data.venueLongitude, 180),
    }
  } catch (error) {
    console.error('Site settings unavailable', error)
    return null
  }
})

export const fetchPage = cache((path: string) => {
  const segments = path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))

  return request<{ data: CmsPage }>(`/api/v1/pages/${segments.join('/')}`, {
    revalidate: contentRevalidate,
  })
})
