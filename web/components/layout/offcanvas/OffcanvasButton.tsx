'use client'

import { useContext } from "react"
import clsx from "clsx";
import { OffcanvasState, OffcanvasStateProps } from "./OffcanvasStateProvider";
import { Button } from "@/components/ui/button";
import { RxHamburgerMenu } from "react-icons/rx";
import { IoIosClose } from "react-icons/io";

export function OffcanvasButton() {
  const { open, handleToggle } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <Button
      aria-expanded={open}
      aria-controls="navigation"
      type="button"
      onClick={handleToggle}
      size="icon-xl"
      className={clsx(
        "md:hidden",
        "absolute",
        "top-4",
        "left-6",
        "z-10",
        "cursor-pointer",
      )}
    >
      {open ? <IoIosClose className="size-10" /> : <RxHamburgerMenu className="size-8" />}
      <span className="sr-only">
        {open ? 'Close' : 'Menu'}
      </span>
    </Button>
  )
};
