'use client'
import { cn } from "cn"
import { OffcanvasState, OffcanvasStateProps } from "./OffcanvasStateProvider"
import { useContext } from "react"
import { OffcanvasButton } from "./OffcanvasButton"


type OffcanvasFrameProps = Readonly<{ children: React.ReactNode }>

export function OffcanvasFrame({ children }: OffcanvasFrameProps) {
  const { open, } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <div data-offcanvas="clip" className="w-full overflow-x-clip scrollbar-none relative">
      <OffcanvasButton />
      <div
        data-offcanvas="Frame"
        data-state={open ? "open" : "closed"}
        className={cn(
          "flex",
          "w-full",
          "transition-transform",
          "duration-300",
          open ? 'translate-x-0' : 'translate-x-[-80vw]',
          "md:transition-none",
          "md:translate-x-0",
        )}>

        {children}

      </div>
    </div>
  )
}