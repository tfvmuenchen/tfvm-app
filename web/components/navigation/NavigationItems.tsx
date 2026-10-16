'use client'

import { isNavGroup, NavItem, NavLink } from "@/types/navigation"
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
  const sharedCss = cn(
    "whitespace-nowrap",
    "text-black",
    "font-medium",
    "cursor-pointer",
    mobile ? "text-xl" : "text-2xl",
    mobile ? "font-sans" : "font-brand",
    mobile ? "mt-16" : "mt-0",
  )



  return navigation ? (
    <ul className={cn(
      "flex",
      mobile ? "gap-4" : "gap-12",
      mobile ? "flex-col" : "flex-row",
    )}>
      {navigation.map((item) =>
        <li key={item.label}>
          {isNavGroup(item) ? (
            <DropdownMenu>
              <NavigationiDropdown item={item} pathname={pathname} mobile={mobile} className={sharedCss} />
            </DropdownMenu>
          ) : (
            <NavigationLink item={item} pathname={pathname} className={sharedCss} />
          )}
        </li>
      )}
    </ul>
  ) : "All angels weep about missing navigation"
}