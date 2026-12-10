import { Card } from "../layout/card/Card"
import { VenueMapBoundary } from "./VenueMapBoundary"
import { venueAddress } from "./venue"

export function VenueBlock() {
  return (
    <Card className="overflow-hidden px-3 pt-3">
      <VenueMapBoundary />
      <address className="px-5 pt-4 whitespace-pre-line not-italic">
        {venueAddress.join("\n")}<br />
        <small>U5 Haltestelle Quiddestraße (Neuperlach)</small>
      </address>
    </Card>
  )
}
