import { formatDate } from '@/lib/formatDate'
import { PostListItem } from '@/types/post'

type NewsMetaProps = Readonly<{
  post: PostListItem
}>

export function NewsMeta({ post }: NewsMetaProps) {
  return (
    <div className="text-sm text-muted-foreground">
      {post.published_at ? (
        <span className="whitespace-nowrap">
          <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
          {post.author?.name ? ' · ' : null}
        </span>
      ) : null}
      {post.author?.name ? (
        <address rel="author" className="inline">
          {post.author.name}
        </address>
      ) : null}
    </div>
  )
}
