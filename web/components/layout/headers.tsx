import clsx from "clsx"
import React from "react"


type HeaderContent = Readonly<{
  children: React.ReactNode
}>
export function ContentHeader({ children }: HeaderContent) {
  return (
    <header className={clsx(
      'flex',
      'items-center',
      'justify-around',
      'w-full',
      'h-40',
      'mb-12',
      'border-b-8',
      'border-brand',
      'font-brand',
      'text-brand',
      'text-3xl',
    )}>
      {children}
    </header>
  )
}
