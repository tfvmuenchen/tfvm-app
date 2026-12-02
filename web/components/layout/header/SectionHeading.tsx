'use client'

import { Suspense, use } from "react";
import { usePathname } from "next/navigation";
import ErrorBoundary from "@/components/errorBoundary/ErrorBoundary";
import { PageTitle } from "@/components/layout/header/PageTitle";
import type { NavItem } from "@/components/navigation/navigation";
import { resolveSection } from "@/components/navigation/resolveSection";
import { withPublicHrefs } from "@/components/navigation/withPublicHrefs";
import { SectionTitle } from "@/components/ui/section-title";

type SectionHeadingProps = Readonly<{ navigation: Promise<{ data: NavItem[] }> }>;

function NoSection() {
  return null;
}

/** Renders nothing if the menu fails to load; `SiteNav` reports that error itself. */
export function SectionHeading({ navigation }: SectionHeadingProps) {
  return (
    <ErrorBoundary fallback={NoSection}>
      <Suspense fallback={null}>
        <SectionHeadingData navigation={navigation} />
      </Suspense>
    </ErrorBoundary>
  );
}

function SectionHeadingData({ navigation }: SectionHeadingProps) {
  const { data } = use(navigation);
  const section = resolveSection(withPublicHrefs(data), usePathname());

  if (section === null) return null;

  return (
    <>
      <PageTitle>{section.label}</PageTitle>
      <SectionTitle className="text-white m-0">{section.heading}</SectionTitle>
    </>
  );
}
