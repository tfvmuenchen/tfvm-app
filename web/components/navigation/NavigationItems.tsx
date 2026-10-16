'use client'

import { isNavGroup, NavItem, NavLink } from "@/types/navigation"
import clsx from "clsx"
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
  console.log(navigation);



  return navigation ? (
    <ul className={clsx(
      "flex",
      mobile ? "gap-4" : "gap-12",
      mobile ? "flex-col" : "flex-row",
    )}>
      {navigation.map((item) =>
        <li key={item.label}>
          {isNavGroup(item) ? (
            <DropdownMenu>
              <NavigationiDropdown item={item} pathname={pathname} mobile={mobile} />
            </DropdownMenu>
          ) : (
            <NavigationLink item={item} pathname={pathname} mobile={mobile} />
          )}
        </li>
      )}
    </ul>
  ) : "All angels weep about missing navigation"
}