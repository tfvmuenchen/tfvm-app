import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ListPagination } from '@/components/pagination/ListPagination'
import {
  fetchInstagramMedia,
  paginateInstagramMedia,
} from '@/lib/instagram'
import { InstagramPostCard } from './InstagramPostCard'

const basePath = '/medien/instagram'

type ListInstagramProps = Readonly<{
  page: number
}>

export async function ListInstagram({ page }: ListInstagramProps) {
  const media = await fetchInstagramMedia()
  const result = paginateInstagramMedia(media, page, basePath)

  if (result.meta.total === 0) {
    return (
      <p className="status my-5 px-4 text-xl md:px-0">
        Derzeit sind keine Instagram-Beiträge verfügbar.
      </p>
    )
  }

  return (
    <section data-layout="instagram feed" className="@container my-5">
      <div className="mb-5 flex justify-end px-4 text-base md:px-0">
        <Link
          className="flex items-center gap-1 text-foreground"
          href="/s/instagram"
        >
          TFVM auf Instagram
          <ArrowUpRight className="stroke-background" aria-hidden />
        </Link>
      </div>

      <ul className="grid min-w-0 grid-cols-1 gap-6 @[40rem]:grid-cols-2 @[72rem]:grid-cols-3"
      >
        <ListPagination
          page={page}
          lastPage={result.meta.last_page}
          basePath={basePath}
          placement="start"
        />
        {result.data.map((item) => (
          <li key={item.id} className="min-w-0">
            <InstagramPostCard media={item} />
          </li>
        ))}
        <ListPagination
          page={page}
          lastPage={result.meta.last_page}
          basePath={basePath}
          placement="end"
        />
      </ul>
    </section>
  )
}
