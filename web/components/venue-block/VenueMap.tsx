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
    <div className="relative z-0 h-64 overflow-hidden bg-background">
      <Map
        initialViewState={{
          longitude: venueLongitude,
          latitude: venueLatitude,
          zoom: 16,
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
          anchor="bottom"
        >
          <svg
            viewBox="0 0 27 34.8"
            role="img"
            aria-label={mapLabel}
            className="block w-[27px]"
          >
            <path
              d="M27,13.5 C27,19.074644 20.250001,27.000002 14.75,34.500002 C14.016665,35.500004 12.983335,35.500004 12.25,34.500002 C6.7499993,27.000002 0,19.222562 0,13.5 C0,6.0441559 6.0441559,0 13.5,0 C20.955844,0 27,6.0441559 27,13.5 Z"
              className="fill-brand"
            />
            <circle cx="13.5" cy="13.5" r="5.5" className="fill-background-ink" />
          </svg>
        </Marker>
      </Map>
    </div>
  )
}
