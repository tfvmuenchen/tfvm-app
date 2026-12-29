'use client'

export function LoadError(message = 'Dieser Inhalt konnte nicht geladen werden.') {
  return (
    <div className="error text-xl text-white">
      <p>{message}</p>
    </div>
  )
}
