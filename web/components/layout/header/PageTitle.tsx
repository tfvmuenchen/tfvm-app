import { cn } from 'cn'
import type { ReactNode } from 'react'

type PageTitleProps = Readonly<{
  children: ReactNode
}>

export function PageTitle({ children }: PageTitleProps) {
  return (
    <h1
      className={cn(
        'text-3xl',
        'leading-7.5',
        'sm:text-4xl',
        'sm:leading-8',
        'md:text-7xl',
        'md:leading-16',
        'text-white',
        'grow',
      )}
    >
      {children}
    </h1>
  )
}
