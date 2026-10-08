'use client'

import React, { useCallback, useMemo, useState } from "react"

export type OffcanvasStateProps = {
  open: boolean,
  handleToggle: () => void
}

type OffcanvasStateProviderProps = Readonly<{
  children: React.ReactNode
}>

export const OffcanvasState = React.createContext<OffcanvasStateProps | null>(null)

export function OffcanvasStateProvider({ children }: OffcanvasStateProviderProps) {
  const [open, setOpen] = useState<boolean>(false)
  const handleToggle = useCallback(() => setOpen((current) => !current), [])
  const value = useMemo(
    () => ({ open, handleToggle }),
    [open, handleToggle],
  )
  return (
    <OffcanvasState.Provider value={value}>
      {children}
    </OffcanvasState.Provider>
  )
}