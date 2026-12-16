import { Suspense, type ReactNode } from 'react'
import ErrorBoundary from './ErrorBoundary'
import { LoadError } from './LoadError'

type AsyncBoundaryProps = Readonly<{
  loading: ReactNode
  error?: (errorMessage: string) => ReactNode
  children: ReactNode
}>

export function AsyncBoundary({ loading, error = LoadError, children }: AsyncBoundaryProps) {
  const fallback = typeof loading === 'string' ? <p>{loading}</p> : loading
  return (
    <ErrorBoundary fallback={error}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </ErrorBoundary>
  )
}
