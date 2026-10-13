import { PostDetail } from "@/types/post"
import { Metadata } from "next"


const siteName = 'Tischfussballvereinigung München'

export function articleMetadata(post: PostDetail, metadataBase: URL | undefined): Metadata {
  const image = post.featured_images[0]
  const path = `/news/${post.slug}`
  const description = post.excerpt ?? undefined

  return {
    metadataBase,
    title: `${post.title} · ${siteName}`,
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      siteName,
      locale: 'de_DE',
      url: path,
      title: post.title,
      ...(description ? { description } : {}),
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at ?? undefined,
      authors: post.author?.name ? [post.author.name] : undefined,
      images: image
        ? [{ url: image.url, alt: image.description || post.title }]
        : undefined,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: post.title,
      ...(description ? { description } : {}),
      images: image ? [image.url] : undefined,
    },
  }
}