'use client'
import { LoadError } from "@/components/errorBoundary/LoadError";

export function NewsError(errorMessage: string) {
  return LoadError(errorMessage, "Bad News, couldn't load")
}