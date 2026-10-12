'use client'

import { clsx } from "clsx"
import { OffcanvasState, OffcanvasStateProps } from "./OffcanvasStateProvider"
import { useContext } from "react"
import { NavigationItems } from "../../navigation/NavigationItems"
import { OffcanvasButton } from "./OffcanvasButton"


type OffcanvasFrameProps = Readonly<{ children: React.ReactNode }>

export function OffcanvasFrame({ children }: OffcanvasFrameProps) {
  const { open, } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <div data-offcanvas="clip" className="w-full overflow-x-hidden scrollbar-none relative">
      <OffcanvasButton />
      <div data-offcanvas="Frame" className={clsx(
        "flex",
        "w-full",
        "transition-transform",
        "duration-300",
        open ? 'translate-x-0' : 'translate-x-[-80vw]',
        "md:transition-none",
        "md:translate-x-0",
      )}>
        <nav
          id="navigation"
          inert={!open}
          aria-label="Mobile Navigation"
          className={clsx(
            "w-[80vw]",
            "shrink-0",
            "bg-brand-background",
            "p-6",
            "md:hidden",
          )}>
          <NavigationItems mobile />
        </nav>
        <div className={clsx(
          "h-dvh",
          "w-full",
          "shrink-0",
          "overflow-y-auto"
        )}>
          {children}
        </div>
      </div>
    </div>
  )
}