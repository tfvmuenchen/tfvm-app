'use client'

import React, { useCallback, useMemo, useState } from "react"

export type OffcanvasStateProps = {
  open: boolean,
  handleToggle: () => void,
  close: () => void,
}

type OffcanvasStateProviderProps = Readonly<{
  children: React.ReactNode
}>

export const OffcanvasState = React.createContext<OffcanvasStateProps | null>(null)

export function OffcanvasStateProvider({ children }: OffcanvasStateProviderProps) {
  const [open, setOpen] = useState<boolean>(false)
  const handleToggle = useCallback(() => setOpen((current) => !current), [])
  const close = useCallback(() => setOpen(false), [])

  const value = useMemo(
    () => ({ open, handleToggle, close }),
    [open, handleToggle, close],
  )
  return (
    <OffcanvasState.Provider value={value}>
      {children}
    </OffcanvasState.Provider>
  )
}
