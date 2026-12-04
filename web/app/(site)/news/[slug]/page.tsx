import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchPost, isNotFound } from '@/lib/cms'
import { rewriteCmsHrefs } from '@/lib/paths'
import { formatDate } from '@/lib/formatDate'
import { BasicLayout } from '@/components/layout/ColsLayout'
import Image from 'next/image'
import { NewsDetailPageProps } from './_meta/generateMetadata'
import { Card } from '@/components/layout/card/Card'
import { ArrowLeft } from 'lucide-react'

export { generateMetadata } from './_meta/generateMetadata'

export const dynamic = 'force-dynamic'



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

  console.log(post)

  return (
    <>
      <BasicLayout>
        <Card
          as='article'
          className='px-64'
        >
          <h2>{post.title}</h2>
          <p className="meta">
            {formatDate(post.published_at)}
            {post.author?.name ? ` · ${post.author.name}` : ''}
          </p>
          {post.excerpt
            ? <strong className="excerpt">{post.excerpt}</strong>
            : null
          }
          <section
            className='mx-18'
          >
            {post.featured_images.map((image) => (
              <Image
                key={image.url}
                src={image.url}
                alt={image.description || post.title}
                width={0}
                height={0}
                sizes="(min-width: 1024px) 33vw, 100vw"
                style={{ width: "100%", height: "auto" }}
              />
              // TODO: add figure
            ))}
          </section>
          <section
            className="content"
            dangerouslySetInnerHTML={{ __html: rewriteCmsHrefs(post.content_html) }}
          />
        </Card>
      </BasicLayout>
      <BasicLayout>
        <nav>
          <Link href="/news" className='text-brand flex gap my-6'><ArrowLeft className="stroke-brand" /> Zurück zu den News</Link>
        </nav>
      </BasicLayout>
    </>

  )
}
