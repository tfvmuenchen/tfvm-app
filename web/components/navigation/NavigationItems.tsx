'use client'

import { isNavGroup, NavItem, } from "@/components/navigation/navigation"
import { cn } from "cn"
import { usePathname } from "next/navigation"
import { NavigationiDropdown } from "./NavigationiDropdown"
import { DropdownMenu } from "../ui/dropdown-menu"
import NavigationLink from "./NavigationLink"

type NavigationItemsProps = Readonly<{
  mobile?: boolean;
  navigation: NavItem[] | undefined
}>


export function NavigationItems({ navigation, mobile = false }: NavigationItemsProps) {

  const pathname = usePathname()
  const defaultCss = cn(
    "mt-0",
    "whitespace-nowrap",
    "text-black",
    "cursor-pointer",
    "font-medium",
    "font-brand",
  )

  const responsiveCss = cn(
    "md:text-base",
    "xl:text-xl",
    "3xl:text-2xl",
  )

  const offcanvasCss = cn(
    "text-xl",
    "font-sans",
    "mt-16",
  )

  const css = cn(
    defaultCss,
    mobile ? offcanvasCss : responsiveCss
  )

  const wrapperCss = cn(
    "flex",
    "items-stretch",
    "justify-between",
    "flex-wrap",
    mobile ? cn(
      "flex-col",
      "gap-4",
    ) : cn(
      "flex-row",
    ),
  )

  if (!navigation || navigation.length === 0) {
    return <p className="error">All angels weep about missing navigation</p>
  }

  return (
    <ul className={wrapperCss}>
      {navigation.map((item) =>
        <li key={item.label} className="flex items-center px-1.5">
          {isNavGroup(item) ? (
            <DropdownMenu>
              <NavigationiDropdown
                item={item}
                pathname={pathname}
                mobile={mobile}
                className={css} />
            </DropdownMenu>
          ) : (
            <NavigationLink
              item={item}
              pathname={pathname}
              className={css}
            />
          )}
        </li>
      )}
    </ul>
  )
}