import { formatDate } from "@/lib/formatDate";
import { PostListItem } from "@/types/post";

type ListFooterNewsProps = Readonly<{
  post: PostListItem
}>

export function ListFooterNews({ post }: ListFooterNewsProps) {
  return (
    <footer className="text-sm text-muted-foreground">
      {post.published_at ? (
        <time dateTime={post.published_at}>
          {formatDate(post.published_at)}
        </time>
      ) : null}
      {post.author?.name ? (
        <>
          {" · "}
          <span rel="author">{post.author.name}</span>
        </>
      ) : null}
      {post.categories.length > 0 ? (
        <>
          {" · "}
          <ul className="inline">
            {post.categories.map((c) => (
              <li key={c.id} className="inline">
                {c.name}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </footer>
  );
}
