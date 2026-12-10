"use client"

import dynamic from "next/dynamic"

export const VenueMapBoundary = dynamic(
  () => import("./VenueMap").then((mod) => mod.VenueMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 bg-background" aria-hidden="true" />
    ),
  },
)
