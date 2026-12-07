import Link from "next/link";
import { cn } from "cn";
import { PostListItem } from "@/types/post";
import { NewsMeta } from "./NewsMeta";

type NewsHeaderProps = Readonly<{
  post: PostListItem;
  tag?: keyof React.JSX.IntrinsicElements;
  linked?: boolean;
}>;

export function NewsHeader({ post, tag: Tag = "h2", linked = false }: NewsHeaderProps) {
  const title = linked
    ? <Link href={`/news/${post.slug}`}>{post.title}</Link>
    : post.title;

  return (
    <section>
      <header className="mb-4">
        <Tag className={cn(
          "font-black",
          "text-3xl",
          "mt-0",
          "mb-3",
        )}>
          {title}
        </Tag>
        <NewsMeta post={post} />
      </header>
      {post.excerpt ? (
        <div className="flex flex-col gap-4 @[28rem]:flex-row @[28rem]:justify-between">
          <p className="text-xl">
            {post.excerpt}
          </p>
        </div>
      ) : null}
    </section>
  );
}
