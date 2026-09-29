import Link from 'next/link'
import { fetchPosts } from '@/lib/cms'
import { formatDate } from '@/lib/formatDate'

export const dynamic = 'force-dynamic'

type NewsPageProps = {
  searchParams: Promise<{ page?: string }>
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  let result
  try {
    result = await fetchPosts(page)
  } catch {
    return <p className="status error">News konnten nicht geladen werden.</p>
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
                <Link href={`/news/${post.slug}`}>{post.title}</Link>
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
          {page > 1 ? (
            <Link href={page === 2 ? '/news' : `/news?page=${page - 1}`}>Zurück</Link>
          ) : (
            <span aria-disabled="true">Zurück</span>
          )}
          <span>
            Seite {result.meta.current_page} von {result.meta.last_page}
          </span>
          {page < result.meta.last_page ? (
            <Link href={`/news?page=${page + 1}`}>Weiter</Link>
          ) : (
            <span aria-disabled="true">Weiter</span>
          )}
        </nav>
      ) : null}
    </section>
  )
}
