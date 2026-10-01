import clsx from "clsx"
import React from "react"
import { BasicLayout } from "../ColsLayout";
import { SiteNav } from "../SiteNav";

type HeaderProps = Readonly<{ children: React.ReactNode }>

export function Header({ children }: HeaderProps) {
  return (
    <header className={clsx(
      'flex',
      'flex-col',
      'text-xl',
      'border-t-32',
      'border-brand',
      'text-brand',
    )}>
      <div data-brand-wrapper className={clsx(
        "w-full",
        "border-y-8",
        "border-brand",
        "my-2",
        "bg-[url(/assets/images/banner.png)]",
        "bg-position-[center_bottom_-35rem]",
        "bg-cover",
      )}>

        <BasicLayout className={clsx(
          "h-full",
          "flex",
          "items-center",
          "gap-8",
          "py-3.5",
        )}>
          {children}
        </BasicLayout>
      </div>
      <div className='mb-10 bg-brand'>
        <BasicLayout className='relative text-black'>
          <SiteNav sticky />
        </BasicLayout>
      </div>
    </header>)
}




type HeaderContent = Readonly<{
  children: React.ReactNode;
  sticky?: boolean;
}>
export function ContentHeader({ sticky = false, children }: HeaderContent) {
  return (
    <div className={clsx(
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
