import clsx from "clsx"
import React from "react";

type CardProps = Readonly<{
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  children: React.ReactNode;
}>

export function Card({ as: Tag = 'div', className, children }: CardProps) {

  const css = clsx(
    'p-8',
    'my-5',
    'rounded-4xl',
    'bg-brand-background',
    className
  )

  return <Tag className={css}>{children}</Tag>
}

