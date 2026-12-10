"use client"

import dynamic from "next/dynamic"
import type { VenueMapProps } from "./VenueMap"

export const VenueMapBoundary = dynamic<VenueMapProps>(
  () => import("./VenueMap").then((mod) => mod.VenueMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 bg-background" aria-hidden="true" />
    ),
  },
)
