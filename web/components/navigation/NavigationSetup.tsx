import { Suspense } from "react";
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary'
import NavigationLoadError from "./NavigationLoadError";
import { SiteNavContent } from "./SiteNavContent";
import { fetchNavigation } from "@/lib/cms";

type NavigationSetupProps = Readonly<{ mobile: boolean }>

export async function NavigationSetup({ mobile }: NavigationSetupProps) {
  return (
    <ErrorBoundary fallback={NavigationLoadError} >
      <Suspense fallback={"Loading navigation..."}>
        <SiteNavContent loader={fetchNavigation} mobile={mobile} />
      </Suspense>
    </ErrorBoundary>
  )
};

