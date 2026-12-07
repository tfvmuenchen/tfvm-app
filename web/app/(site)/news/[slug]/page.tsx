import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchPost, isNotFound } from '@/lib/cms'
import { renderCmsHtml } from '@/lib/cmsHtml'
import { formatDate } from '@/lib/formatDate'
import { BasicLayout } from '@/components/layout/ColsLayout'
import { CmsImage } from '@/components/image/CmsImage'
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
            {post.featured_images.map((image, index) => {
              const alt = image.description || post.title
              // TODO: add figure
              return image.width && image.height
                ? <CmsImage
                  key={image.url}
                  src={image.url}
                  alt={alt}
                  width={image.width}
                  height={image.height}
                  priority={index === 0}
                />
                // eslint-disable-next-line @next/next/no-img-element
                : <img key={image.url} src={image.url} alt={alt} />
            })}
          </section>
          <section className="content">
            {renderCmsHtml(post.content_html)}
          </section>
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
