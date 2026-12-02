import { Paginated, PostListItem } from "@/types/post";
import { use } from "react";
import { PaginationNews } from "./PaginationNews";
import Link from "next/link";
import { cn } from "cn";
import { NewsMeta } from "./NewsMeta";
import { Card } from "@/components/layout/card/Card";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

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
    <div>
      <ul>
        {news.data.map((post, index) => {
          if (index === 0 || index === 1) {
            console.log(post)
          }
          return (
            <li key={post.id}>
              <Card as="article" className="mx-auto px-36">
                <header>
                  <Tag className={cn(
                    'text-3xl',
                    'mb-8',
                  )}>
                    <Link href={`/news/${post.slug}`}>{post.title}!</Link>
                  </Tag>
                  <NewsMeta post={post} />
                </header>
                <section className="gap-4">
                  <div className="flex justify-between">
                    <p className="flex mb-4 lg:w-text text-xl">
                      {post.excerpt}
                    </p>
                    {
                      post.featured_image?.url && <Image
                        key={post.featured_image.url}
                        src={post.featured_image.url}
                        alt={post.featured_image.description ?? post.title}
                        width={0}
                        height={0}
                        className={cn(
                          "m-0",
                          home
                            ? "mx-0"
                            : "mr-46 ml-24",
                        )}
                        sizes="(min-width: 1024px) 33vw, 100vw"
                        style={{ width: "300px", height: "auto" }}
                      />
                    }
                  </div>
                  {/* <footer >
                    <Link className="flex text-sm justify-end my-3" href={`/news/${post.slug}`}>
                      zum Artikel <ArrowUpRight size={15} className="self-center" />
                    </Link>
                  </footer> */}
                </section>


              </Card>
            </li>
          )
        })}
      </ul>
      {showPagination && <PaginationNews news={news} page={page} />}
    </div>
  )
}
