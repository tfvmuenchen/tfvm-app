'use client'
import { LoadError } from '@/components/errorBoundary/LoadError'

export function NewsError() {
  return LoadError('Die News konnten nicht geladen werden.')
}
