import { fetchSite } from '@/lib/cms'
import type { SiteCopy } from '@/types/site'

/** Copy on the public site today. Used when a field is empty or the CMS request fails. */
export const builtinSiteCopy: SiteCopy = {
  heroTitle: 'Vier Stangen. Zwei Tore.\nEine Leidenschaft.',
  heroSubtitle: 'Tischfussball aus der Landeshauptstadt',
  missionTitle: 'Unsere Leidenschaft',
  missionHeadline: 'Tischfußball ist Sport.',
  missionDescription:
    'Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.',
  newsTitle: 'Aktuelles aus dem Verein',
  communityTitle: 'Gemeinsam am Tisch',
}

function textOr(value: unknown, fallback: string) {
  if (typeof value !== 'string') {
    return fallback
  }

  const trimmed = value.trim()
  return trimmed === '' ? fallback : trimmed
}

/**
 * Saved text when it is non-empty. The built-in sentence when that field is blank
 * or the request throws, so a CMS outage still shows the hero.
 */
export async function loadSiteCopy(): Promise<SiteCopy> {
  try {
    const { data } = await fetchSite()

    return {
      heroTitle: textOr(data?.heroTitle, builtinSiteCopy.heroTitle),
      heroSubtitle: textOr(data?.heroSubtitle, builtinSiteCopy.heroSubtitle),
      missionTitle: textOr(data?.missionTitle, builtinSiteCopy.missionTitle),
      missionHeadline: textOr(data?.missionHeadline, builtinSiteCopy.missionHeadline),
      missionDescription: textOr(data?.missionDescription, builtinSiteCopy.missionDescription),
      newsTitle: textOr(data?.newsTitle, builtinSiteCopy.newsTitle),
      communityTitle: textOr(data?.communityTitle, builtinSiteCopy.communityTitle),
    }
  } catch {
    return builtinSiteCopy
  }
}
