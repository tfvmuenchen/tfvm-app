import { CmsPage } from '@/types/page'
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

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${cmsOrigin}${path}`, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new CmsRequestError(`API request failed (${response.status})`, response.status)
  }

  return response.json() as Promise<T>
}

export function isNotFound(error: unknown) {
  return error instanceof CmsRequestError && error.status === 404
}

export function fetchPosts(page = 1, perPage = 10) {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  return request<Paginated<PostListItem>>(`/api/v1/posts?${params}`)
}

export function fetchPost(slug: string) {
  return request<{ data: PostDetail }>(`/api/v1/posts/${encodeURIComponent(slug)}`)
}

export function fetchNavigation() {
  return request<{ data: NavItem[] }>('/api/v1/navigation')
}

export function fetchPage(path: string) {
  const segments = path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))

  return request<{ data: CmsPage }>(`/api/v1/pages/${segments.join('/')}`)
}