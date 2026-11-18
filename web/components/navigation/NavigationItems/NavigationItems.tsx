'use client'

import { NavItem, } from "@/components/navigation/navigation"
import { cn } from "cn"
import { usePathname } from "next/navigation"
import { RenderNavigationItem } from "./RenderNavigationItem"

type NavigationItemsProps = Readonly<{
  mobile: boolean;
  navigation: NavItem[]
}>


export function NavigationItems({ navigation, mobile }: NavigationItemsProps) {

  const pathname = usePathname()
  const defaultCss = cn(
    "mt-0",
    "whitespace-nowrap",
    "text-white",
    "cursor-pointer",
    "font-medium",
    "font-brand",
  )

  const responsiveCss = cn(
    "md:text-base",
    "xl:text-lg",
    "3xl:text-2xl",
  )

  const offcanvasCss = cn(
    "text-xl",
    "text-brand",
    "mt-2",
  )

  const css = cn(
    defaultCss,
    mobile ? offcanvasCss : responsiveCss
  )

  const wrapperCss = cn(
    "flex",
    "items-stretch",
    "flex-wrap",
    "py-[1px]",
    mobile ? cn(
      "flex-col",
      "gap-4",
      "mt-16",
    ) : cn(
      "flex-row",
      "gap-x-[1.2%]",
      "gap-y-[0]",
    ),
  )

  return (
    <ul className={wrapperCss}>
      {navigation.map((item) =>
        <RenderNavigationItem
          key={item.label}
          item={item}
          pathname={pathname}
          mobile={mobile}
          className={css}
        />
      )}
    </ul>
  )
}



