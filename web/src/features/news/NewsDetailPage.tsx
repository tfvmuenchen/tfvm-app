import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchPost } from '../../api/posts'
import type { PostDetail } from '../../types/post'

function formatDate(value: string | null) {
  if (!value) {
    return ''
  }

  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

export function NewsDetailPage() {
  const { slug } = useParams()
  const [post, setPost] = useState<PostDetail | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) {
      return
    }

    let cancelled = false

    fetchPost(slug)
      .then(({ data }) => {
        if (!cancelled) {
          setPost(data)
          setError(null)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Beitrag nicht gefunden.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [slug])

  if (error) {
    return (
      <section>
        <p className="status error">{error}</p>
        <Link to="/news">Zurück zu den News</Link>
      </section>
    )
  }

  if (!post) {
    return <p className="status">Lade Beitrag …</p>
  }

  return (
    <article className="post-detail">
      <p>
        <Link to="/news">← Zurück zu den News</Link>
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
