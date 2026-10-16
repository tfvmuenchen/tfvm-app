const cmsPublicPaths = [
  { cms: '/tut/kjt', publicPath: '/turniere-und-trainings/jugendtraining' },
  { cms: '/tut/dyp', publicPath: '/turniere-und-trainings/doppelturnierserie' },
  { cms: '/tfvm/mitgliedwerden', publicPath: '/tfvm/mitglied-werden' },
] as const

const cmsByPublic = new Map(cmsPublicPaths.map((entry) => [entry.publicPath, entry.cms]))
const publicByCms = new Map(cmsPublicPaths.map((entry) => [entry.cms, entry.publicPath]))

function pathnameOf(path: string): string | null {
  if (!path.startsWith('/')) {
    return null
  }

  const end = path.search(/[?#]/)
  const pathname = end === -1 ? path : path.slice(0, end)

  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }

  return pathname
}

export function toCmsPath(path: string): string {
  const withSlash = path.startsWith('/') ? path : `/${path}`
  const pathname = pathnameOf(withSlash)
  if (!pathname) {
    return path
  }

  return cmsByPublic.get(pathname) ?? path
}

export function toPublicPath(path: string): string {
  const pathname = pathnameOf(path)
  if (!pathname) {
    return path
  }

  const publicPath = publicByCms.get(pathname)
  if (!publicPath) {
    return path
  }

  const end = path.search(/[?#]/)
  const suffix = end === -1 ? '' : path.slice(end)

  return publicPath + suffix
}

const hrefPattern = /href=(["'])([^"']+)\1/g

export function rewriteCmsHrefs(html: string): string {
  return html.replace(hrefPattern, (match, quote: string, href: string) => {
    const next = toPublicPath(href)
    return next === href ? match : `href=${quote}${next}${quote}`
  })
}

export const cmsPathRedirects = cmsPublicPaths.map((entry) => ({
  source: entry.cms,
  destination: entry.publicPath,
  statusCode: 301 as const,
}))

export function publicPathForCms(cms: string): string {
  return publicByCms.get(cms) ?? cms
}
