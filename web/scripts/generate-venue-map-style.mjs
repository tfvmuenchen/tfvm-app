// Recolors the OpenFreeMap Liberty style and writes public/maps/venue.json.
//
// This is a manual maintenance step. Dev and build do not run it.
// From web/:
//
//   node scripts/generate-venue-map-style.mjs
//
// Regenerate after a palette change, a recolor-rule change, or an intentional
// Liberty update. The marker in components/info-block/VenueMap.tsx uses this
// same brand hex (#f2ef42) and has to be updated with the palette.
//
// Rules match layer ids. A renamed upstream layer keeps Liberty's color.
// When intentionally updating Liberty, verify that its sprite, glyph, and
// source URLs are still absolute. This script copies those URLs unchanged.

import { writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const libertyStyleUrl = "https://tiles.openfreemap.org/styles/liberty"
const outputPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "../public/maps/venue.json",
)

const land = "#414245"
const ink = "#0a0a0a"
const surface = "#f0f0ed"
const brand = "#f2ef42"
const park = "#5c5a32"

const majorRoadId = /motorway|trunk|primary|secondary|tertiary|link/

const colorPaintKeys = [
  "background-color",
  "fill-color",
  "fill-outline-color",
  "fill-extrusion-color",
  "line-color",
]

function geometryColor(id) {
  if (id === "background") {
    return land
  }
  if (id === "water" || id.startsWith("waterway_")) {
    return ink
  }
  if (
    id === "park" ||
    id === "park_outline" ||
    id === "landcover_wood" ||
    id === "landcover_grass"
  ) {
    return park
  }
  if (
    id.startsWith("landuse_") ||
    id.startsWith("landcover_") ||
    id.startsWith("aeroway_")
  ) {
    return land
  }
  if (id === "building" || id === "building-3d") {
    return ink
  }
  if (id.includes("casing")) {
    return ink
  }

  const road =
    id.startsWith("road_") || id.startsWith("tunnel_") || id.startsWith("bridge_")
  if (road && majorRoadId.test(id)) {
    return brand
  }
  if (road) {
    return surface
  }
  if (id.startsWith("boundary_") || id.includes("rail")) {
    return surface
  }
  return undefined
}

function recolorLayer(layer) {
  const paint = {
    ...layer.paint,
  }

  // Labels stay on the text rule even when the id also matches a fill, such as
  // waterway_line_label. Ink text on the ink water would disappear.
  if (layer.type === "symbol") {
    if (paint["text-color"] == null) {
      return layer
    }
    const width = paint["text-halo-width"]
    return {
      ...layer,
      paint: {
        ...paint,
        "text-color": surface,
        "text-halo-color": ink,
        "text-halo-width": typeof width === "number" && width >= 1.25 ? width : 1.25,
      },
    }
  }

  const color = geometryColor(layer.id)
  if (!color) {
    return layer
  }

  for (const key of colorPaintKeys) {
    if (paint[key] != null) {
      paint[key] = color
    }
  }

  if (typeof paint["fill-pattern"] === "string") {
    delete paint["fill-pattern"]
    paint["fill-color"] = color
  }

  return { ...layer, paint }
}

const response = await fetch(libertyStyleUrl)
if (!response.ok) {
  throw new Error(`Liberty style responded ${response.status}`)
}

const style = await response.json()
style.layers = style.layers.map(recolorLayer)

await writeFile(outputPath, `${JSON.stringify(style, null, 2)}\n`)
console.log("Wrote public/maps/venue.json")
