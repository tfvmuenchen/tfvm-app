import { cn } from "cn"
import React from "react"
import { BasicLayout } from "../ColsLayout";
import { SiteNav } from "../../navigation/SiteNav";

type HeaderProps = Readonly<{ children: React.ReactNode }>

export function Header({ children }: HeaderProps) {
  return (
    <>

      <SiteNav sticky />
      <header className={cn(
        'flex',
        'flex-col',
        'text-xl',
        // 'border-t-32',
        // 'border-brand',
        'text-white',
      )}>
        <div data-brand-wrapper className={cn(
          "w-full",
          // "border-t-8",
          // "border-brand",
          // "mt-2",
          "bg-[linear-gradient(90deg,rgba(0,0,0,1)_0%,rgba(255,255,255,0)_25%,rgba(255,255,255,0)_100%),url(/assets/images/tfvm-header.png)]",
          "bg-position-[center_center]",
          "bg-cover",
          "bg-fixed",
          "md:h-84",
          "border-b-2",
          "border-brand",
          "mb-10",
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




type HeaderContent = Readonly<{
  children: React.ReactNode;
  sticky?: boolean;
}>
export function ContentHeader({ sticky = false, children }: HeaderContent) {
  return (
    <div className={cn(
      'h-32',
      'flex',
      'items-center',
      'w-full',
      'font-brand',
      'font-semibold',
      'text-5xl',
      sticky && 'sticky top-0 z-10'
    )}>
      {children}
    </div>
  )
}
