import { cn } from 'cn'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'

type ListPaginationProps = Readonly<{
  page: number
  lastPage: number
  basePath: string
  placement: 'start' | 'end'
}>

function PageNumbers({ page, lastPage }: Readonly<{ page: number; lastPage: number }>) {
  return (
    <span aria-current="page" className="text-5xl font-black text-muted-foreground">
      Seite {page} / {lastPage}
    </span>
  )
}

function pageHref(basePath: string, page: number) {
  return page <= 1 ? basePath : `${basePath}?page=${page}`
}

export function ListPagination({
  page,
  lastPage,
  basePath,
  placement,
}: ListPaginationProps) {
  const showStart = placement === 'start' && page > 1
  const showEnd = placement === 'end' && page < lastPage
  if (!showStart && !showEnd) {
    return null
  }

  const label = placement === 'start' ? 'Vorherige Seite' : 'Nächste Seite'
  const pages = <PageNumbers page={page} lastPage={lastPage} />
  const linkCss = cn(
    'flex',
    'flex-col',
    'gap-2',
    'text-2xl',
    'text-brand',
    showStart ? 'text-right' : 'text-left',
  )
  const wrapperCss = cn('flex', 'flex-col', 'gap-4', 'mb-6')

  return (
    <li className="min-w-0">
      <nav aria-label={label} className="flex h-full items-center justify-center">
        {showStart ? (
          <div className={wrapperCss}>
            {pages}
            <Link className={linkCss} href={pageHref(basePath, page - 1)}>
              Neuere
              <br />
              Beiträge <ArrowLeft className="self-end stroke-brand" />
            </Link>
          </div>
        ) : (
          <div className={wrapperCss}>
            {pages}
            <Link className={linkCss} href={pageHref(basePath, page + 1)}>
              Ältere
              <br />
              Beiträge <ArrowRight className="self-start stroke-brand" />
            </Link>
          </div>
        )}
      </nav>
    </li>
  )
}
