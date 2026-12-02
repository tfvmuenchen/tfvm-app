import { formatDate } from "@/lib/formatDate";
import { PostListItem } from "@/types/post";

type NewsMetaProps = Readonly<{
  post: PostListItem
}>

export function NewsMeta({ post }: NewsMetaProps) {
  return (
    <div className="flex text-md text-muted-foreground">
      {post.published_at ? (
        <time dateTime={post.published_at}>
          {formatDate(post.published_at)}
        </time>
      ) : null}
      {post.author?.name ? (
        <>
          {" · "}
          <address rel="author">{post.author.name}</address>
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
    </div>
  );
}
