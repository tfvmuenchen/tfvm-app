export type NavLink = {
  label: string
  href: string
  title?: string
  heading?: string
  external?: boolean
}

export type NavGroup = {
  label: string
  heading: string
  href: null
  children: NavLink[]
}

export type NavItem = NavLink | NavGroup

export function isNavGroup(item: NavItem): item is NavGroup {
  return item.href === null
}

/** Kickerstudio is the external URL. Login leaves the app at `/adm`. Both open in a new browsing context. */
export function opensInNewWindow(item: NavLink): boolean {
  return item.external === true || item.href === '/adm'
}
