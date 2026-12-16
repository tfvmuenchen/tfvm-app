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
      <ul className="grid min-w-0 grid-cols-1 gap-5 @[40rem]:grid-cols-2 @[72rem]:grid-cols-3"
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
