import type React from 'react'

type NewsHeaderProps = Readonly<{
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
}>

// Todo - is a seperated header justified
export function NewsHeader({ as: Tag = 'h1', className: css }: NewsHeaderProps) {
  return (
    <Tag className={css}>Was gibt es Neues aus unserem Verein?</Tag>
  )
}
