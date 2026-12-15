import { Paginated, PostListItem } from "@/types/post";
import { use } from "react";
import Link from "next/link";
import { cn } from "cn";
import { Card } from "@/components/layout/card/Card";
import { ListPagination } from "@/components/pagination/ListPagination";
import { ArrowRight } from "lucide-react";
import { NewsHeader } from "./NewsHeader";

type ListNewsProps = Readonly<{
  result: (page?: number, perPage?: number) => Promise<Paginated<PostListItem>>;
  page: number;
  perPage?: number;
  showPagination?: boolean;
  tag?: keyof React.JSX.IntrinsicElements;
  home?: boolean;
}>

export function ListNews({ result, page, perPage = 10, showPagination = true, tag: Tag = 'h2', home = false }: ListNewsProps) {
  const news = use(result(page, perPage))
  return (
    <section className="@container my-5">
      <ul className={cn(
        "grid min-w-0 grid-cols-1 @[40rem]:grid-cols-2 @[72rem]:grid-cols-3",
        home ? "gap-5" : "gap-6"
      )}>
        {showPagination && (
          <ListPagination
            page={page}
            lastPage={news.meta.last_page}
            basePath="/news"
            placement="start"
          />
        )}
        {news.data.map((post) => {
          return (
            <li key={post.id} className="min-w-0">
              <Card as="article" className="@container my-0 h-full flex flex-col justify-between">
                <NewsHeader post={post} tag={Tag} linked />
                <footer>
                  <Link className="flex justify-end w-full mt-3" href={`/news/${post.slug}`}><ArrowRight className="stroke-background" /></Link>
                </footer>
              </Card>
            </li>
          )
        })}
        {showPagination && (
          <ListPagination
            page={page}
            lastPage={news.meta.last_page}
            basePath="/news"
            placement="end"
          />
        )}
      </ul>
    </section>
  )
}
