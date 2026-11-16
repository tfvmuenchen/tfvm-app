import { Metadata } from "next"
import { requestOrigin } from "./requestOrigin"
import { headers } from "next/headers"
import { fetchPost, isNotFound } from "@/lib/cms"
import { articleMetadata } from "./articleMetadata"
import { notFound } from "next/navigation"

export type NewsDetailPageProps = Readonly<{
  params: Promise<{ slug: string }>
}>


export async function generateMetadata({ params }: NewsDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const metadataBase = requestOrigin(await headers())

  try {
    const { data: post } = await fetchPost(slug)
    return articleMetadata(post, metadataBase)
  } catch (error) {
    if (isNotFound(error)) {
      notFound()
    }

    return { title: 'News', metadataBase }
  }
}