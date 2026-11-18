import { cn } from "cn"
import React from "react";

type CardProps = Readonly<{
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  children: React.ReactNode;
}>

export function Card({ as: Tag = 'div', className, children }: CardProps) {

  const css = cn(
    'p-8',
    'my-5',
    'rounded-sm',
    'bg-card',
    'text-card-foreground',
    className
  )

  return <Tag className={css}>{children}</Tag>
}

