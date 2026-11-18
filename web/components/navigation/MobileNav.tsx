'use client'

import { OffcanvasState, OffcanvasStateProps } from "@/components/layout/offcanvas/OffcanvasStateProvider"
import { NavGroup, NavItem, isNavGroup } from "@/components/navigation/navigation"
import { NavigationLink } from "@/components/navigation/NavigationLink"
import { mobileLinkCss } from "@/components/navigation/navStyles"
import { cn } from "cn"
import { usePathname } from "next/navigation"
import { useContext } from "react"

const wrapperCss = cn(
  "flex",
  "items-stretch",
  "flex-wrap",
  "py-[1px]",
  "flex-col",
  "gap-4",
  "mt-16",
)

const listCss = cn(
  "flex",
  "relative",
  "flex-col",
)

const groupCss = cn(
  listCss,
  "relative",
  "before:absolute",
  "before:inset-y-1",
  "before:inset-x-1",
  "before:-left-3",
  "before:w-1",
  "before:bg-border",
  "before:content-['']",
)

type MobileNavProps = Readonly<{
  navigation: NavItem[]
}>

export function MobileNav({ navigation }: MobileNavProps) {
  const pathname = usePathname()
  const { handleToggle } = useContext(OffcanvasState) as OffcanvasStateProps

  return (
    <ul className={wrapperCss}>
      {navigation.map((item) =>
        isNavGroup(item) ? (
          <MobileGroup
            key={item.label}
            item={item}
            pathname={pathname}
            toggleOffcanvas={handleToggle}
          />
        ) : (
          <li key={item.label} className={listCss}>
            <NavigationLink
              item={item}
              pathname={pathname}
              className={mobileLinkCss}
              showIndicator
              toggleOffcanvas={handleToggle}
            />
          </li>
        )
      )}
    </ul>
  )
}

type MobileGroupProps = Readonly<{
  item: NavGroup;
  pathname: string;
  toggleOffcanvas: () => void;
}>

function MobileGroup({ item: { label, children }, pathname, toggleOffcanvas }: MobileGroupProps) {
  return (
    <li className={groupCss}>
      <p className={cn(mobileLinkCss, "text-white", "cursor-default")}>{label}</p>
      <ul>
        {children.map((child) =>
          <li key={`${label}:${child.label}`} className={listCss}>
            <NavigationLink
              item={child}
              pathname={pathname}
              className={mobileLinkCss}
              showIndicator
              toggleOffcanvas={toggleOffcanvas}
            />
          </li>
        )}
      </ul>
    </li>
  )
}
