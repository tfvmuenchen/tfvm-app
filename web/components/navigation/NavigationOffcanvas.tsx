'use client'
import { cn } from "cn"
import { ReactNode, useContext } from "react"
import { OffcanvasState, OffcanvasStateProps } from "../layout/offcanvas/OffcanvasStateProvider"

type NavigationOffcanvasProps = Readonly<{
  children: ReactNode
}>

export function NavigationOffcanvas({ children }: NavigationOffcanvasProps) {
  const { open } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <section
      id="navigation"
      inert={!open}
      aria-label="Mobile Navigation"
      className={cn(
        "w-[80vw]",
        "shrink-0",
        "bg-brand-background",
        "p-6",
        "md:hidden",
      )}>
      {children}
    </section>
  )
};
