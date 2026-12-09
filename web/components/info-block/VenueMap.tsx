"use client"

import Map, { Marker } from "react-map-gl/maplibre"
import {
  setWorkerUrl,
  type FilterSpecification,
  type Map as MapLibreMap,
} from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { venueAddress, venueLatitude, venueLongitude } from "./venue"

setWorkerUrl(
  new URL(
    "maplibre-gl/dist/maplibre-gl-worker.mjs",
    import.meta.url,
  ).toString(),
)

const mapLabel = `Karte: ${venueAddress.join(", ")}`

const hiddenPoi = "Bewohnerzentrum"

const poiNameFields = ["name", "name:latin", "name:de", "name_de", "name_en"]

function withoutHiddenPoi(current: FilterSpecification | void): FilterSpecification {
  const exclusion: FilterSpecification[] = poiNameFields.map((field) => [
    "!",
    ["in", hiddenPoi, ["coalesce", ["get", field], ""]],
  ])

  const combined = (current ? ["all", current, ...exclusion] : ["all", ...exclusion]) as FilterSpecification
  return combined
}

function hideBewohnerzentrumLabel(map: MapLibreMap) {
  for (const layer of map.getStyle()?.layers ?? []) {
    if (layer.type !== "symbol" || layer["source-layer"] !== "poi") continue
    map.setFilter(layer.id, withoutHiddenPoi(map.getFilter(layer.id)))
  }
}

export function VenueMap() {
  return (
    <div className="relative z-0 mt-4 h-64 overflow-hidden rounded-sm bg-background">
      <Map
        initialViewState={{
          longitude: venueLongitude,
          latitude: venueLatitude,
          zoom: 17,
        }}
        onLoad={(event) => hideBewohnerzentrumLabel(event.target)}
        style={{ width: "100%", height: "100%" }}
        mapStyle="/maps/venue.json"
        locale={{
          "Map.Title": mapLabel,
          "Marker.Title": mapLabel,
          "AttributionControl.ToggleAttribution": "Quellenangabe ein- oder ausblenden",
        }}
      >
        <Marker
          longitude={venueLongitude}
          latitude={venueLatitude}
          color="#f2ef42"
          anchor="bottom"
        />
      </Map>
    </div>
  )
}
