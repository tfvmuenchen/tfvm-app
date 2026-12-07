import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchPost, isNotFound } from '@/lib/cms'
import { renderCmsHtml } from '@/lib/cmsHtml'
import { BasicLayout, ColsLayout } from '@/components/layout/ColsLayout'
import { NewsHeader } from '../_components/NewsHeader'
import { CmsImage } from '@/components/image/CmsImage'
import { NewsDetailPageProps } from './_meta/generateMetadata'
import { Card } from '@/components/layout/card/Card'
import { ArrowLeft } from 'lucide-react'
import { InfoBlock } from '@/components/info-block/InfoBlock'

export { generateMetadata } from './_meta/generateMetadata'

export const dynamic = 'force-dynamic'

function BackToNews() {
  return (
    <nav>
      <Link href="/news" className='text-brand flex gap my-6'><ArrowLeft className="stroke-brand" /> Zurück zu den News</Link>
    </nav>
  )
}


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
        <BackToNews />
      </section>
    )
  }

  const images = post.featured_images.filter((image) => image.url)

  return (
    <>
      <ColsLayout card={false}>
        <Card
          as='article'
        >
          <NewsHeader post={post} />
          {images.length > 0 && (
            <section
              className='mx-18'
            >
              {images.map((image, index) => {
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
          )}
          <section className="content mt-8 pt-8  border-t-2 border-text-muted">
            {renderCmsHtml(post.content_html)}
          </section>
        </Card>
        <aside>
          <InfoBlock />
        </aside>
      </ColsLayout>
      <BasicLayout>
        <BackToNews />
      </BasicLayout>
    </>

  )
}
