import { cn } from "cn"
import React from "react";

type CardProps = Readonly<{
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  children: React.ReactNode;
}>

export function Card({ as: Tag = 'div', className: css, children }: CardProps) {

  return (
    <Tag
      data-layout="card"
      className={cn(
        'p-8',
        'my-5',
        'md:rounded-sm',
        'bg-card',
        'text-card-foreground',
        css
      )}>
      {children}
    </Tag>
  )
}

