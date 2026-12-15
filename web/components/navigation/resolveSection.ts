import { isNavGroup, type NavItem } from './navigation'

export type ResolvedSection = { title: string; heading: string; href: string }



/** An explicit title wins; otherwise the link label, or the group's label for a child. */
function displayTitle(title: string | undefined, label: string): string {
  return title ?? label
}

/** Group children use their own heading when set, otherwise the group's; external links and links without a heading are dropped. */
function sectionTargets(items: NavItem[]): ResolvedSection[] {
  return items.flatMap((item) => {
    if (isNavGroup(item)) {
      return item.children
        .filter((child) => !child.external)
        .map((child) => ({
          href: child.href,
          title: displayTitle(child.title, item.label),
          heading: child.heading ?? item.heading,
        }))
    }
    return !item.external && item.heading
      ? [{ href: item.href, title: displayTitle(item.title, item.label), heading: item.heading }]
      : []
  })
}

/** `/` is excluded, otherwise every unknown route would get the Startseite section. */
function isBelow(pathname: string, href: string): boolean {
  return href !== '/' && pathname.startsWith(`${href}/`)
}

function toSection({ title, heading, href }: ResolvedSection): ResolvedSection {
  return { title, heading, href }
}

/** Expects hrefs already passed through `withPublicHrefs`. */
export function resolveSection(items: NavItem[], pathname: string): ResolvedSection | null {
  const targets = sectionTargets(items)

  const exact = targets.find((target) => target.href === pathname)
  if (exact) {
    return toSection(exact)
  }

  const closest = targets
    .filter((target) => isBelow(pathname, target.href))
    .sort((a, b) => b.href.length - a.href.length)[0]

  return closest ? toSection(closest) : null
}
