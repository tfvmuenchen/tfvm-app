'use client'
import { Component, ReactNode } from 'react'

type ErrorBoundaryProps = {
  children: ReactNode
  /** Gets no error details, so none can reach visitors. */
  fallback: () => ReactNode
}
type ErrorBoundaryState = {
  hasError: boolean
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? this.props.fallback() : this.props.children
  }
}
