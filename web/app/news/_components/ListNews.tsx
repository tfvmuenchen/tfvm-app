import { Paginated, PostListItem } from "@/types/post";
import { use } from "react";
import { PaginationNews } from "./PaginationNews";
import Link from "next/link";
import clsx from "clsx";
import { ListFooterNews } from "./ListFooterNews";

type ListNewsProps = Readonly<{
  result: (page?: number, perPage?: number) => Promise<Paginated<PostListItem>>;
  page: number
}>

export function ListNews({ result, page }: ListNewsProps) {
  const news = use(result(page))
  return (
    <div className="grow">
      <ul className="post-list">
        {news.data.map((post) => {
          return (
            <li key={post.id} className={clsx(
              'p-8',
              'my-5',
              'rounded-4xl',
              'bg-gray-900',
            )}>
              <article className="w-text">
                <h2>
                  <Link href={`/news/${post.slug}`}>{post.title}</Link>
                </h2>

                {post.excerpt ? <p>{post.excerpt}</p> : null}

                <ListFooterNews post={post} />

              </article>
            </li>
          )
        })}
      </ul>
      <PaginationNews news={news} page={page} />
    </div>
  )
}
