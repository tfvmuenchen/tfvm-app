'use client'

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { cn } from 'cn'
import { Button, buttonVariants } from '@/components/ui/button'

type PreviewLinkProps = Readonly<ComponentProps<'a'> & { href: string; kind: 'pdf' | 'image' }>

function fileName(href: string) {
  const name = new URL(href, window.location.href).pathname.split('/').pop() ?? href
  try {
    return decodeURIComponent(name)
  } catch {
    return name
  }
}

function isOutside(event: PointerEvent<HTMLDialogElement>) {
  const rect = event.currentTarget.getBoundingClientRect()
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
}

export function PreviewLink({ href, kind, onClick, ...rest }: PreviewLinkProps) {
  const [title, setTitle] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const pressedOutside = useRef(false)
  const titleId = useId()

  useEffect(() => {
    if (title === null) {
      return
    }
    dialogRef.current?.showModal()
    closeRef.current?.focus()
  }, [title])

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      (kind === 'pdf' && !navigator.pdfViewerEnabled)
    ) {
      return
    }

    event.preventDefault()
    const link = event.currentTarget
    setTitle(link.textContent?.trim() || link.querySelector('img')?.alt.trim() || fileName(href))
  }

  const lacksClosedBy = () => !('closedBy' in HTMLDialogElement.prototype)

  return (
    <>
      <a {...rest} href={href} onClick={handleClick} />
      {title !== null &&
        createPortal(
          <dialog
            ref={dialogRef}
            {...({ closedby: 'any' } as object)}
            aria-labelledby={titleId}
            onClose={() => setTitle(null)}
            onPointerDown={(event) => {
              if (lacksClosedBy()) {
                pressedOutside.current = isOutside(event)
              }
            }}
            onPointerUp={(event) => {
              if (lacksClosedBy() && pressedOutside.current && isOutside(event)) {
                event.currentTarget.close()
              }
            }}
            className={cn(
              'm-auto',
              'p-0',
              'w-[min(90vw,64rem)]',
              'max-w-none',
              'h-[85dvh]',
              'max-h-none',
              'open:flex',
              'flex-col',
              'overflow-hidden',
              'rounded-xl',
              'border',
              'bg-card',
              'text-card-foreground',
              'shadow-xl',
            )}
          >
            <h1 id={titleId} className="truncate px-4 py-3 text-lg font-semibold">
              {title}
            </h1>
            {kind === 'pdf' ? (
              <iframe title={title} src={href} className="w-full flex-1 border-y" />
            ) : (
              <div className="relative flex-1 border-y">
                <Image src={href} alt={title} fill sizes="90vw" className="object-contain" />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2 px-4 py-3">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'outline' })}
              >
                In neuem Fenster öffnen
              </a>
              <form method="dialog">
                <Button ref={closeRef} type="submit">
                  Schließen
                </Button>
              </form>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  )
}
