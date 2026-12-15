'use client'

import { useContext } from "react"
import { cn } from "cn";
import { OffcanvasState, OffcanvasStateProps } from "./OffcanvasStateProvider";
import { BasicLayout } from "../ColsLayout";
import { BrandClubTitle } from "../header/Brand";
import { Button } from "@/components/ui/button";
import { RxHamburgerMenu } from "react-icons/rx";
import { IoIosClose } from "react-icons/io";

export function OffcanvasButton() {
  const { open, handleToggle } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <div className="sticky top-0 z-10 shrink-0 bg-background-ink py-4 nav-wide:hidden">
      <Button
        aria-expanded={open}
        aria-controls="navigation"
        type="button"
        onClick={handleToggle}
        size="icon-sm"
        className={cn(
          "shrink-0",
          "cursor-pointer",
          "absolute",
          "top-2",
          "left-2"
        )}
      >
        {open ? <IoIosClose className="size-10" /> : <RxHamburgerMenu className="size-8" />}
        <span className="sr-only">
          {open ? 'Close' : 'Menu'}
        </span>
      </Button>
      <BasicLayout className="flex items-center gap-4">
        <BrandClubTitle className="min-w-0 text-xl" />
      </BasicLayout>
    </div>
  )
};
