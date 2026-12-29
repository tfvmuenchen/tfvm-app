'use client'
import { LoadError } from '../errorBoundary/LoadError'

export default function NavigationLoadError() {
  return LoadError('Die Navigation konnte nicht geladen werden.')
}
