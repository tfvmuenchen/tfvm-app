import { Card } from "../layout/card/Card"
import { VenueMapBoundary } from "./VenueMapBoundary"
import { loadSiteCopy } from "@/lib/siteCopy"

function mapLabel(address: string) {
  const lines = address
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "")

  return `Karte: ${lines.join(", ")}`
}

export async function VenueBlock() {
  const site = await loadSiteCopy()

  return (
    <Card className="overflow-hidden px-3 pt-3">
      <VenueMapBoundary
        latitude={site.venueLatitude}
        longitude={site.venueLongitude}
        label={mapLabel(site.venueAddress)}
      />
      <address className="px-5 pt-4 whitespace-pre-line not-italic">
        {site.venueAddress}
      </address>
    </Card>
  )
}
