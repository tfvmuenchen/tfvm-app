export type SiteLink = {
  title: string
  url: string
}

/** Copy after empty CMS fields fall back to the sentences on the site today. */
export type SiteCopy = {
  missionTitle: string
  missionHeadline: string
  missionDescription: string
  instagramTitle: string
  newsTitle: string
  communityTitle: string
  venueTitle: string
  venueAddress: string
  venueLatitude: number
  venueLongitude: number
  infoQrCodes: SiteLink[]
  infoLinks: SiteLink[]
}
