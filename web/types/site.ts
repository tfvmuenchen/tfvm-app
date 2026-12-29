export type SiteLink = {
  title: string
  url: string
}

/**
 * `data` of `GET /api/v1/site`. The CMS trims the texts and drops incomplete link rows. An
 * empty text or list is the editor's choice; a coordinate is `null` when empty or invalid.
 */
export type SiteCopy = {
  missionTitle: string
  missionHeadline: string
  missionDescription: string
  instagramTitle: string
  newsTitle: string
  communityTitle: string
  venueTitle: string
  venueAddress: string
  venueLatitude: number | null
  venueLongitude: number | null
  infoQrCodes: SiteLink[]
  infoLinks: SiteLink[]
}
