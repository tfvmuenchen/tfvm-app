'use client'
import React, { Component, ReactNode } from "react";

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: (errorMessage: string) => ReactNode
};
type ErrorBoundaryState = {
  error: string | null;
};

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state = { error: null }
  static getDerivedStateFromError(error: unknown) {
    if (error instanceof Error) {
      return { error: error.message }
    }
    return { error }
  }

  render() {
    if (this.props.fallback && this.state.error) {
      return this.props.fallback(this.state.error)
    }

    if (this.state.error) {
      return (
        <div className="error">
          <p className="text-xl">{this.state.error}</p>
        </div>
      )
    }
    return this.props.children
  }
}

