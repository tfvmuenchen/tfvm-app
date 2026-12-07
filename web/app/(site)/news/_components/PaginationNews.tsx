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
    <span aria-current="page" className="text-white text-2xl">Seite {page} / {lastPage}</span>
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
  const pages = showStart || page === 1 ? <PageNumbers page={page} lastPage={lastPage} /> : null

  return (
    <li className="min-w-0">
      <nav aria-label={label} className={cn(
        "flex flex-col  h-full flex-wrap justify-center gap-8",
        showStart ? "items-start" : "items-end"
      )}>
        {showStart ? (
          <>
            {pages}
            <Link className="flex flex-col gap-2 text-2xl text-brand" href={page === 2 ? "/news" : `/news?page=${page - 1}`}>
              <ArrowLeft className="stroke-brand" />Neuere<br />Beiträge
            </Link>
          </>
        ) : (
          <>
            {pages}
            <Link className="flex items-end text-right  flex-col gap-2 text-2xl text-brand" href={`/news?page=${page + 1}`}>
              <ArrowRight className="stroke-brand" /> Ältere<br />Beiträge
            </Link>
          </>
        )}

      </nav>
    </li>
  )
}
