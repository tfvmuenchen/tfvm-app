import { cache } from 'react'
import { CmsPage } from '@/types/page'
import type { MemberVerification } from '@/types/member'
import type { SiteCopy } from '@/types/site'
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
  /** POST body. A request without one is a GET. */
  body?: unknown
  /** Seconds to reuse the response across requests. Omitted means never. */
  revalidate?: number
}>

async function request<T>(path: string, { body, revalidate }: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${cmsOrigin}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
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

export const fetchSite = cache(() =>
  request<{ data: SiteCopy }>('/api/v1/site', { revalidate: shellRevalidate }),
)

export const fetchPage = cache((path: string) => {
  const segments = path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))

  return request<{ data: CmsPage }>(`/api/v1/pages/${segments.join('/')}`, {
    revalidate: contentRevalidate,
  })
})

export function verifyMember(verificationNumber: string) {
  return request<{ data: MemberVerification }>('/api/v1/members/verify', {
    body: { verification_number: verificationNumber },
  })
}