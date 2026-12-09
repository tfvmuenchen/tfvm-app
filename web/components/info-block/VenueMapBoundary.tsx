"use client"

import dynamic from "next/dynamic"

export const VenueMapBoundary = dynamic(
  () => import("./VenueMap").then((mod) => mod.VenueMap),
  {
    ssr: false,
    loading: () => (
      <div className="mt-4 h-64 rounded-sm bg-background" aria-hidden="true" />
    ),
  },
)
