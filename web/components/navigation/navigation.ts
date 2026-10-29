export type NavLink = {
  label: string
  href: string
  external?: boolean
}

export type NavGroup = {
  label: string
  href: null
  children: NavLink[]
}

export type NavItem = NavLink | NavGroup

export function isNavGroup(item: NavItem): item is NavGroup {
  return item.href === null
}
