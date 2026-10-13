import { Paginated, PostListItem } from "@/types/post";
import { use } from "react";
import { PaginationNews } from "./PaginationNews";
import Link from "next/link";
import clsx from "clsx";
import { NewsMeta } from "./NewsMeta";
import { Card } from "@/components/layout/card/Card";

type ListNewsProps = Readonly<{
  result: (page?: number, perPage?: number) => Promise<Paginated<PostListItem>>;
  page: number;
  perPage?: number;
  showPagination?: boolean;
}>

export function ListNews({ result, page, perPage = 10, showPagination = true }: ListNewsProps) {
  const news = use(result(page, perPage))
  if (perPage === 10) {
    console.log(news)
  }
  return (
    <div>
      <ul>
        {news.data.map((post) => {
          return (
            <li key={post.id}>
              <Card as="article" className="mx-auto">
                <h2 className={clsx(
                  'font-brand',
                  'text-brand',
                  'text-2xl',
                  'mb-8',
                )}>
                  <Link href={`/news/${post.slug}`}>{post.title}</Link>
                </h2>

                {post.excerpt ? <p className="mb-4 lg:w-text text-xl">{post.excerpt}</p> : null}

                <NewsMeta post={post} />

              </Card>
            </li>
          )
        })}
      </ul>
      {showPagination && <PaginationNews news={news} page={page} />}
    </div>
  )
}
