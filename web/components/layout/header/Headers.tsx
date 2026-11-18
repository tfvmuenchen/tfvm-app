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
        'text-brand',
      )}>
        <div data-brand-wrapper className={cn(
          "w-full",
          // "border-t-8",
          // "border-brand",
          // "mt-2",
          "bg-[url(/assets/images/tfvm-header.png)]",
          "bg-position-[center_center]",
          "bg-cover",
          "bg-fixed",
          "xl:h-64",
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
      'text-brand',
      'text-5xl',
      sticky && 'sticky top-0 z-10'
    )}>
      {children}
    </div>
  )
}
