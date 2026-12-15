'use client'
import { cn } from "cn"
import { ReactNode, useContext } from "react"
import { OffcanvasState, OffcanvasStateProps } from "../layout/offcanvas/OffcanvasStateProvider"

type NavigationOffcanvasProps = Readonly<{
  children: ReactNode
}>

export function NavigationOffcanvas({ children }: NavigationOffcanvasProps) {
  const { open, handleToggle } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <>
      <button
        className={
          cn(
            open ? "block" : "hidden",
            "absolute",
            "inset-y-0",
            "left-(--nav-panel-width)",
            "right-0",
            "z-10",
          )
        }
        onClick={handleToggle}
      />
      <section
        id="navigation"
        inert={!open}
        aria-label="Mobile Navigation"
        className={cn(
          "w-(--nav-panel-width)",
          "shrink-0",
          "sticky",
          "top-0",
          "self-start",
          "h-dvh",
          "group-data-[state=open]/frame:h-full",
          "group-data-[state=open]/frame:self-stretch",
          "overflow-y-auto",
          "overscroll-contain",
          "bg-card-foreground",
          "p-6",
          "nav-wide:hidden",
        )}>
        {children}
      </section>
    </>
  )
};
