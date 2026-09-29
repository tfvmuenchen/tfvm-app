import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchPost, isNotFound } from '@/lib/cms'
import { formatDate } from '@/lib/formatDate'

export const dynamic = 'force-dynamic'

type NewsDetailPageProps = {
  params: Promise<{ slug: string }>
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { slug } = await params

  let post
  try {
    ;({ data: post } = await fetchPost(slug))
  } catch (error) {
    if (isNotFound(error)) {
      notFound()
    }

    return (
      <section>
        <p className="status error">News konnten nicht geladen werden.</p>
        <Link href="/news">Zurück zu den News</Link>
      </section>
    )
  }

  return (
    <article className="post-detail">
      <p>
        <Link href="/news">← Zurück zu den News</Link>
      </p>
      <h1>{post.title}</h1>
      <p className="meta">
        {formatDate(post.published_at)}
        {post.author?.name ? ` · ${post.author.name}` : ''}
      </p>
      {post.featured_images.map((image) => (
        <img key={image.url} src={image.url} alt={image.description || post.title} />
      ))}
      {post.excerpt ? <p className="excerpt">{post.excerpt}</p> : null}
      <div
        className="content"
        dangerouslySetInnerHTML={{ __html: post.content_html }}
      />
    </article>
  )
}
