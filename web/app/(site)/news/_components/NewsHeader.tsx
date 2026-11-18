import type React from 'react'

type NewsHeaderProps = Readonly<{
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
}>

export function NewsHeader({ as: Tag = 'h1', className: css }: NewsHeaderProps) {
  return (
    <Tag className={css}>Was gibt&apos;s Neues?</Tag>
  )
}
