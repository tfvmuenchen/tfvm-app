import { Paginated, PostListItem } from "@/types/post";
import Link from "next/link";

type PaginationNewsProps = Readonly<{
  news: Paginated<PostListItem>;
  page: number;
}>

export function PaginationNews({ news, page }: PaginationNewsProps) {
  return (
    <nav className="pagination">
      {page > 1 ? (
        <Link href={page === 2 ? '/news' : `/news?page=${page - 1}`}>Zurück</Link>
      ) : (
        <span aria-disabled="true">Zurück</span>
      )}
      <span>
        Seite {news.meta.current_page} von {news.meta.last_page}
      </span>
      {page < news.meta.last_page ? (
        <Link href={`/news?page=${page + 1}`}>Weiter</Link>
      ) : (
        <span aria-disabled="true">Weiter</span>
      )}
    </nav>
  )
}
