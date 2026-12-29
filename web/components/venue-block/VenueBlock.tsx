import { Card } from '../layout/card/Card'
import { VenueMapBoundary } from './VenueMapBoundary'
import { fetchSite } from '@/lib/cms'

function mapLabel(address: string) {
  const lines = address
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')

  return lines.length > 0 ? `Karte: ${lines.join(', ')}` : 'Karte'
}

export async function VenueBlock() {
  const site = await fetchSite()
  if (site === null) {
    return null
  }

  const { venueAddress: address, venueLatitude: latitude, venueLongitude: longitude } = site
  const map =
    latitude !== null && longitude !== null ? (
      <VenueMapBoundary latitude={latitude} longitude={longitude} label={mapLabel(address)} />
    ) : null

  if (map === null && address === '') {
    return null
  }

  return (
    <Card className="overflow-hidden px-3 pt-3">
      {map}
      {address && <address className="px-5 pt-4 whitespace-pre-line not-italic">{address}</address>}
    </Card>
  )
}
