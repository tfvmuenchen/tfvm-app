import { cn } from "cn"
import React from "react"

type CardProps = Readonly<{
  as?: keyof React.JSX.IntrinsicElements
  className?: string
  children: React.ReactNode
}>

export function Card({
  as: Tag = "div",
  className: css,
  children,
}: CardProps) {
  return (
    <Tag
      data-layout="card"
      className={cn("my-5 bg-card p-8 text-card-foreground md:rounded-sm", css)}
    >
      {children}
    </Tag>
  )
}
