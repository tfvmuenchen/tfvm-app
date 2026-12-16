'use client'
import { cn } from 'cn'
import { OffcanvasState, OffcanvasStateProps } from './OffcanvasStateProvider'
import { useContext } from 'react'
import { OffcanvasButton } from './OffcanvasButton'

type OffcanvasFrameProps = Readonly<{ children: React.ReactNode }>

export function OffcanvasFrame({ children }: OffcanvasFrameProps) {
  const { open } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <div className="@container/nav w-full">
      <div
        data-offcanvas="clip"
        className={cn(
          'w-full',
          'overflow-x-clip',
          'scrollbar-none',
          'relative',
          'nav-compact:has-[[data-offcanvas=Frame][data-state=open]]:flex',
          'nav-compact:has-[[data-offcanvas=Frame][data-state=open]]:flex-col',
          'nav-compact:has-[[data-offcanvas=Frame][data-state=open]]:h-dvh',
          'nav-compact:has-[[data-offcanvas=Frame][data-state=open]]:overflow-hidden',
        )}
      >
        <OffcanvasButton />
        <div
          data-offcanvas="Frame"
          data-state={open ? 'open' : 'closed'}
          className={cn(
            'group/frame',
            'flex',
            'w-full',
            'data-[state=open]:flex-1',
            'data-[state=open]:min-h-0',
            'transition-transform',
            'duration-300',
            open ? 'translate-x-0' : `-translate-x-(--nav-panel-width)`,
            'nav-wide:transition-none',
            'nav-wide:translate-x-0',
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
