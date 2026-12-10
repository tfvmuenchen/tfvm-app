import { Paginated, PostListItem } from "@/types/post";
import { cn } from "cn";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

type PaginationNewsProps = Readonly<{
  news: Paginated<PostListItem>;
  page: number;
  placement: "start" | "end";
}>

function PageNumbers({ page, lastPage }: Readonly<{ page: number; lastPage: number }>) {
  return (
    <span aria-current="page" className="text-muted-foreground text-5xl font-black">Seite {page} / {lastPage}</span>
  )
}

export function PaginationNews({ news, page, placement }: PaginationNewsProps) {
  const lastPage = news.meta.last_page
  const showStart = placement === "start" && page > 1
  const showEnd = placement === "end" && page < lastPage
  if (!showStart && !showEnd) {
    return null
  }

  const label = placement === "start" ? "Vorherige Seite" : "Nächste Seite"
  const pages = <PageNumbers page={page} lastPage={lastPage} />
  const linkCss = cn(
    "flex",
    "flex-col",
    "gap-2",
    "text-2xl",
    "text-brand",
    showStart ? "text-right" : "text-left",
  )
  const wrapperCss = cn(
    "flex",
    "flex-col",
    "gap-4",
    "mb-6",
  )

  return (
    <li className="min-w-0">
      <nav aria-label={label} className={cn(
        "flex h-full justify-center items-center",
      )}>
        {showStart ? (
          <div className={wrapperCss}>
            {pages}
            <Link className={linkCss} href={page === 2 ? "/news" : `/news?page=${page - 1}`}>
              Neuere<br />Beiträge <ArrowLeft className="stroke-brand self-end" />
            </Link>
          </div>
        ) : (
          <div className={wrapperCss}>
            {pages}
            <Link className={linkCss} href={`/news?page=${page + 1}`}>
              Ältere<br />Beiträge <ArrowRight className="stroke-brand  self-start" />
            </Link>
          </div>
        )}

      </nav>
    </li>
  )
}
