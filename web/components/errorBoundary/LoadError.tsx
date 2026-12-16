'use client'

import React from 'react'

export function LoadError(errorMessage: string, custom: string = "Couldn't load") {
  return (
    <div className="error text-xl">
      <p>
        {custom}: {errorMessage}
      </p>
    </div>
  )
}
