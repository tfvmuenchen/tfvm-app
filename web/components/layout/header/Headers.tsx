import { cn } from "cn"
import React from "react"
import { BasicLayout } from "../ColsLayout";
import { SiteNav } from "../../navigation/SiteNav";
import type { NavItem } from "../../navigation/navigation";

type HeaderProps = Readonly<{
  children: React.ReactNode;
  navigation: Promise<{ data: NavItem[] }>;
  home?: boolean;
}>

export function Header({ children, navigation, home = false }: HeaderProps) {
  return (
    <>
      <SiteNav sticky navigation={navigation} />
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
          home ? "md:h-84" : "md:h-54",
        )}>

          <BasicLayout className={cn(
            "h-full",
            "py-3.5",
          )}>
            {children}
          </BasicLayout>
        </div>
      </header>
    </>
  )
}

