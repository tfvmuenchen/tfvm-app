'use client'

import { useContext } from "react"
import { cn } from "cn";
import { OffcanvasState, OffcanvasStateProps } from "./OffcanvasStateProvider";
import { Button } from "@/components/ui/button";
import { RxHamburgerMenu } from "react-icons/rx";
import { IoIosClose } from "react-icons/io";

export function OffcanvasButton() {
  const { open, handleToggle } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <div className="sticky top-4 z-10 h-0 nav-wide:hidden">
      <Button
        aria-expanded={open}
        aria-controls="navigation"
        type="button"
        onClick={handleToggle}
        size="icon-xl"
        className={cn(
          "absolute",
          "top-0",
          "left-6",
          "cursor-pointer",
        )}
      >
        {open ? <IoIosClose className="size-10" /> : <RxHamburgerMenu className="size-8" />}
        <span className="sr-only">
          {open ? 'Close' : 'Menu'}
        </span>
      </Button>
    </div>
  )
};
