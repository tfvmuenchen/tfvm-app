import type { Paginated, PostDetail, PostListItem } from '../types/post'

async function request<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`)
  }

  return response.json() as Promise<T>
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
