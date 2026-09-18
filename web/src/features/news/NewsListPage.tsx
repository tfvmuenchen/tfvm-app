import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchPosts } from '../../api/posts'
import type { Paginated, PostListItem } from '../../types/post'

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

export function NewsListPage() {
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<Paginated<PostListItem> | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    fetchPosts(page)
      .then((data) => {
        if (!cancelled) {
          setResult(data)
          setError(null)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('News konnten nicht geladen werden.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [page])

  if (error) {
    return <p className="status error">{error}</p>
  }

  if (!result) {
    return <p className="status">Lade News …</p>
  }

  return (
    <section>
      <h1>News</h1>
      {result.data.length === 0 ? (
        <p>Keine Beiträge gefunden.</p>
      ) : (
        <ul className="post-list">
          {result.data.map((post) => (
            <li key={post.id} className="post-card">
              <h2>
                <Link to={`/news/${post.slug}`}>{post.title}</Link>
              </h2>
              {post.excerpt ? <p>{post.excerpt}</p> : null}
              <p className="meta">
                {formatDate(post.published_at)}
                {post.author?.name ? ` · ${post.author.name}` : ''}
                {post.categories.length
                  ? ` · ${post.categories.map((category) => category.name).join(', ')}`
                  : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
      {result.meta.last_page > 1 ? (
        <nav className="pagination">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Zurück
          </button>
          <span>
            Seite {result.meta.current_page} von {result.meta.last_page}
          </span>
          <button
            type="button"
            disabled={page >= result.meta.last_page}
            onClick={() => setPage((current) => current + 1)}
          >
            Weiter
          </button>
        </nav>
      ) : null}
    </section>
  )
}
