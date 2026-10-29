import { toPublicPath } from "@/lib/paths"
import { isNavGroup, NavItem } from "./navigation"

/** Rewrite CMS hrefs on nav links to public paths. Groups keep `href: null`; only their children are rewritten. */
export function withPublicHrefs(items: NavItem[]): NavItem[] {
  return items.map((item) =>
    isNavGroup(item)
      ? {
          ...item,
          children: item.children.map((child) => ({
            ...child,
            href: toPublicPath(child.href),
          })),
        }
      : { ...item, href: toPublicPath(item.href) },
  )
}
