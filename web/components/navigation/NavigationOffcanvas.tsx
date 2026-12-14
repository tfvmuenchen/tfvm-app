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
            "left-[80vw]",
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
          "w-[80vw]",
          "shrink-0",
          "sticky",
          "top-0",
          "self-start",
          "h-dvh",
          "overflow-y-auto",
          "overscroll-contain",
          "bg-background-ink",
          "p-6",
          "nav-wide:hidden",
        )}>
        {children}
      </section>
    </>
  )
};
