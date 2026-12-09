'use client'

import { cn } from "cn"
import { useContext, type ReactNode } from "react"
import { OffcanvasState, type OffcanvasStateProps } from "./OffcanvasStateProvider"

type OffcanvasMainProps = Readonly<{
  children: ReactNode
}>

export function OffcanvasMain({ children }: OffcanvasMainProps) {
  const { open } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <div
      data-layout="root-layout:page-shell"
      inert={open}
      className={cn(
        "w-full",
        "shrink-0",
        "flex",
        "flex-col",
        "min-h-dvh",
        "text-xl",
      )}
    >
      {children}
    </div>
  )
}
