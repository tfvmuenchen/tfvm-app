import { isNavGroup, type NavItem } from './navigation'

export type ResolvedSection = { label: string; heading: string }

type SectionTarget = ResolvedSection & { href: string }

/** Group children carry their group's label and heading; external links and links without a heading are dropped. */
function sectionTargets(items: NavItem[]): SectionTarget[] {
  return items.flatMap((item) => {
    if (isNavGroup(item)) {
      return item.children
        .filter((child) => !child.external)
        .map((child) => ({ href: child.href, label: item.label, heading: item.heading }))
    }
    return !item.external && item.heading
      ? [{ href: item.href, label: item.label, heading: item.heading }]
      : []
  })
}

/** `/` is excluded, otherwise every unknown route would get the Startseite section. */
function isBelow(pathname: string, href: string): boolean {
  return href !== '/' && pathname.startsWith(`${href}/`)
}

function toSection({ label, heading }: SectionTarget): ResolvedSection {
  return { label, heading }
}

/** Expects hrefs already passed through `withPublicHrefs`. */
export function resolveSection(items: NavItem[], pathname: string): ResolvedSection | null {
  const targets = sectionTargets(items)

  const exact = targets.find((target) => target.href === pathname)
  if (exact) return toSection(exact)

  const closest = targets
    .filter((target) => isBelow(pathname, target.href))
    .sort((a, b) => b.href.length - a.href.length)[0]

  return closest ? toSection(closest) : null
}
