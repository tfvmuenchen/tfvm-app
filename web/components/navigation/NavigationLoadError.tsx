'use client'
import { LoadError } from "../errorBoundary/LoadError";


export default function NavigationLoadError(errorMessage: string) {
  return LoadError(errorMessage, "Angels weep over missing navigation")
};
