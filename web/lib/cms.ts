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
 * Responses are read from the Data Cache instead of per request. The menu and the site
 * copy are the same on every page and change only on deploy, so their lifetime can grow
 * independently of the one for posts and pages, which editors change.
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

/** Checks the structure only. Trimming and range checks are done by the CMS. */
function isSiteCopy(value: unknown): value is SiteCopy {
  return (
    isRecord(value) &&
    siteTextFields.every((field) => typeof value[field] === 'string') &&
    [value.venueLatitude, value.venueLongitude].every(
      (coordinate) => coordinate === null || typeof coordinate === 'number',
    ) &&
    [value.infoQrCodes, value.infoLinks].every(
      (links) => Array.isArray(links) && links.every(isSiteLink),
    )
  )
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
    if (!isSiteCopy(data)) {
      throw new Error('Unexpected /api/v1/site response')
    }

    return data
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
