import { Paginated, PostListItem } from "@/types/post";
import { use } from "react";
import { PaginationNews } from "./PaginationNews";
import Link from "next/link";
import { cn } from "cn";
import { NewsMeta } from "./NewsMeta";
import { Card } from "@/components/layout/card/Card";
import { SectionTitle } from "@/components/ui/section-title";

type ListNewsProps = Readonly<{
  result: (page?: number, perPage?: number) => Promise<Paginated<PostListItem>>;
  page: number;
  perPage?: number;
  showPagination?: boolean;
  tag?: keyof React.JSX.IntrinsicElements;
  title: string;
}>

export function ListNews({ result, page, perPage = 10, showPagination = true, tag: Tag = 'h2', title }: ListNewsProps) {
  const news = use(result(page, perPage))
  return (
    <div>
      <SectionTitle>
        {title}
      </SectionTitle>
      <ul>
        {news.data.map((post) => {
          return (
            <li key={post.id}>
              <Card as="article" className="mx-auto">
                <Tag className={cn(
                  'font-brand',
                  'text-brand',
                  'text-2xl',
                  'mb-8',
                )}>
                  <Link href={`/news/${post.slug}`}>{post.title}</Link>
                </Tag>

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
