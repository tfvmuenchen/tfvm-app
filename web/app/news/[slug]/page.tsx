import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchPost, isNotFound } from '@/lib/cms'
import { formatDate } from '@/lib/formatDate'
import { BasicLayout, ColsLayout } from '@/components/layout/ColsLayout'
import Image from 'next/image'

export const dynamic = 'force-dynamic'

type NewsDetailPageProps = Readonly<{
  params: Promise<{ slug: string }>
}>

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { slug } = await params

  let post
  try {
    ; ({ data: post } = await fetchPost(slug))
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
  console.log('post', post)
  return (
    <>
      <BasicLayout>
        <nav>
          <Link href="/news">← Zurück zu den News</Link>
        </nav>

      </BasicLayout>

      <ColsLayout>
        <article>
          <h2>{post.title}</h2>
          <p className="meta">
            {formatDate(post.published_at)}
            {post.author?.name ? ` · ${post.author.name}` : ''}
          </p>
          {post.excerpt ? <p className="excerpt">{post.excerpt}</p> : null}
          <div
            className="content"
            dangerouslySetInnerHTML={{ __html: post.content_html }}
          />
        </article>
        {post.featured_images.map((image) => (
          <figure key={image.url}>
            <Image src={image.url} alt={image.description || post.title} style={{ objectFit: "contain" }} />
          </figure>
        ))}
      </ColsLayout>
    </>

  )
}
