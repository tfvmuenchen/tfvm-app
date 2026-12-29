import { fetchSite } from '@/lib/cms'
import type { SiteCopy, SiteLink } from '@/types/site'

/**
 * This is just a fallback. Editing it does not change the site while the CMS supplies these values.
 *
 * The values actually used are edited in the October backend under
 * Einstellungen → TFVM → Startseite, served by `GET /api/v1/site`
 * (`cms/plugins/tfvm/api/http/controllers/SiteController.php`) and loaded by `loadSiteCopy()` below.
 * October has its own defaults in `cms/plugins/tfvm/api/models/SiteSettings.php`; keep both in sync.
 *
 * Used when a text field is empty, a coordinate or list is missing, or the CMS request fails.
 */
export const builtinSiteCopy: SiteCopy = {
  missionTitle: 'Unsere Leidenschaft',
  missionHeadline: 'Tischfußball ist Sport.',
  missionDescription:
    'Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.',
  instagramTitle: 'Neues von den Stangen',
  newsTitle: 'Aktuelles aus dem Verein',
  communityTitle: 'Gemeinsam am Tisch',
  venueTitle: 'Wir sind hier',
  venueAddress:
    'Tischfußballvereinigung München e. V.\nKurt-Eisner-Straße 28\n81735 München\nU5 Haltestelle Quiddestraße',
  venueLatitude: 48.105891,
  venueLongitude: 11.652221,
  infoQrCodes: [
    { title: 'TFVM Turniere', url: 'https://chat.whatsapp.com/JTFKNj7SOGCFgFgKe1qMkj' },
    { title: 'TFVM-Smalltalk', url: 'https://chat.whatsapp.com/FW49Yl9Iace7KdH13TiVBF' },
  ],
  infoLinks: [
    { title: 'Mitglied werden', url: '/tfvm/mitglied-werden' },
    { title: 'Infos zum Jugendtraining', url: '/turniere-und-trainings/jugendtraining' },
    { title: 'Monster DYP am Montag', url: '/turniere-und-trainings/doppelturnierserie' },
  ],
}

function textOr(value: unknown, fallback: string) {
  if (typeof value !== 'string') {
    return fallback
  }

  const trimmed = value.trim()
  return trimmed === '' ? fallback : trimmed
}

function coordinate(value: unknown, min: number, max: number) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    return null
  }

  return value
}

function linkRows(value: unknown): SiteLink[] {
  if (!Array.isArray(value)) {
    return []
  }

  const rows: SiteLink[] = []

  for (const row of value) {
    if (row === null || typeof row !== 'object') {
      continue
    }

    const record = row as { title?: unknown; url?: unknown }
    if (typeof record.title !== 'string' || typeof record.url !== 'string') {
      continue
    }

    const title = record.title.trim()
    const url = record.url.trim()
    if (title === '' || url === '') {
      continue
    }

    rows.push({ title, url })
  }

  return rows
}

function linksOr(value: unknown, fallback: SiteLink[]) {
  if (!Array.isArray(value)) {
    return fallback
  }

  return linkRows(value)
}

/**
 * Saved text when it is non-empty. The built-in sentence when that field is blank
 * or the request throws, so a CMS outage still shows the homepage sections.
 * An empty address or a missing coordinate uses the same copy.
 * One missing coordinate keeps both built-in numbers, so the pin is not split across sources.
 * A JSON array of QR codes or links is the editor's list, including an empty one.
 * The built-in lists apply when that value is not an array.
 */
export async function loadSiteCopy(): Promise<SiteCopy> {
  try {
    const { data } = await fetchSite()
    const latitude = coordinate(data?.venueLatitude, -90, 90)
    const longitude = coordinate(data?.venueLongitude, -180, 180)
    const coordinatesMissing = latitude === null || longitude === null

    return {
      missionTitle: textOr(data?.missionTitle, builtinSiteCopy.missionTitle),
      missionHeadline: textOr(data?.missionHeadline, builtinSiteCopy.missionHeadline),
      missionDescription: textOr(data?.missionDescription, builtinSiteCopy.missionDescription),
      instagramTitle: textOr(data?.instagramTitle, builtinSiteCopy.instagramTitle),
      newsTitle: textOr(data?.newsTitle, builtinSiteCopy.newsTitle),
      communityTitle: textOr(data?.communityTitle, builtinSiteCopy.communityTitle),
      venueTitle: textOr(data?.venueTitle, builtinSiteCopy.venueTitle),
      venueAddress: textOr(data?.venueAddress, builtinSiteCopy.venueAddress),
      venueLatitude: coordinatesMissing ? builtinSiteCopy.venueLatitude : latitude,
      venueLongitude: coordinatesMissing ? builtinSiteCopy.venueLongitude : longitude,
      infoQrCodes: linksOr(data?.infoQrCodes, builtinSiteCopy.infoQrCodes),
      infoLinks: linksOr(data?.infoLinks, builtinSiteCopy.infoLinks),
    }
  } catch {
    return builtinSiteCopy
  }
}
