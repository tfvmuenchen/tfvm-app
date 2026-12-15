import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import React from "react"

const cardVariants = cva("md:rounded-sm", {
  variants: {
    variant: {
      default: "my-5 bg-card p-8 text-card-foreground",
      media: "overflow-clip",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

type CardProps = Readonly<
  {
    as?: keyof React.JSX.IntrinsicElements
    className?: string
    children: React.ReactNode
  } & VariantProps<typeof cardVariants>
>

export function Card({
  as: Tag = "div",
  className: css,
  children,
  variant,
}: CardProps) {
  return (
    <Tag
      data-layout="card"
      className={cn(cardVariants({ variant }), css)}
    >
      {children}
    </Tag>
  )
}
