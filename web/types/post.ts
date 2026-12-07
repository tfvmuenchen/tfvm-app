export type Category = {
  id: number
  name: string
  slug: string
}

export type Author = {
  name: string
} | null

export type FeaturedImage = {
  url: string
  title: string | null
  description: string | null
  width: number | null
  height: number | null
}

export type PostListItem = {
  id: number
  title: string
  slug: string
  excerpt: string | null
  published_at: string | null
  updated_at: string | null
  author: Author
  categories: Category[]
  featured_image: FeaturedImage | null
}

export type PostDetail = PostListItem & {
  content: string
  content_html: string
  featured_images: FeaturedImage[]
}

export type Paginated<T> = {
  data: T[]
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
  meta: {
    path: string
    per_page: number
    total: number
    current_page: number
    last_page: number
    from: number | null
    to: number | null
  }
}
