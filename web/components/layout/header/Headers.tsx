import { cn } from "cn"
import React from "react"
import { BasicLayout } from "../ColsLayout";
import { SiteNav } from "../../navigation/SiteNav";

type HeaderProps = Readonly<{ children: React.ReactNode }>

export function Header({ children }: HeaderProps) {
  return (
    <>
      <SiteNav sticky />
      <header
        data-layout="header"
        className={cn(
          'flex',
          'flex-col',
          'text-xl',
          'text-white',
        )}>
        <div data-layout="brand-wrapper" className={cn(
          "w-full",
          // "bg-[linear-gradient(90deg,var(--bg-ink)_0%,rgba(255,255,255,0)_65%,rgba(255,255,255,0)_100%),url(/assets/images/tfvm-header.png)]",
          "bg-[url(/assets/images/tfvm-header.png)]",
          "bg-position-[center_center]",
          "bg-cover",
          "bg-fixed",
          "md:h-84",
        )}>

          <BasicLayout className={cn(
            "h-full",
            "flex",
            "items-center",
            "gap-8",
            "py-3.5",
          )}>
            {children}
          </BasicLayout>
        </div>
      </header>

    </>
  )
}

