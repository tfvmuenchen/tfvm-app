'use client'

import { use } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AsyncBoundary } from "@/components/errorBoundary/AsyncBoundary";
import { PageTitle } from "@/components/layout/header/PageTitle";
import type { NavItem } from "@/components/navigation/navigation";
import { resolveSection } from "@/components/navigation/resolveSection";
import { withPublicHrefs } from "@/components/navigation/withPublicHrefs";
import { SectionTitle } from "@/components/ui/section-title";
import { withLineBreaks } from "@/lib/lineBreaks";

type SectionHeadingProps = Readonly<{ navigation: Promise<{ data: NavItem[] }> }>;

function NoSection() {
  return null;
}

/** Renders nothing if the menu fails to load; `SiteNav` reports that error itself. */
export function SectionHeading({ navigation }: SectionHeadingProps) {
  return (
    <AsyncBoundary loading={null} error={NoSection}>
      <SectionHeadingData navigation={navigation} />
    </AsyncBoundary>
  );
}

function SectionHeadingData({ navigation }: SectionHeadingProps) {
  const { data } = use(navigation);
  const pathname = usePathname();
  const section = resolveSection(withPublicHrefs(data), pathname);
  if (section === null) {
    return null;
  }

  const title = withLineBreaks(section.title);

  return (
    <>
      <PageTitle>
        {pathname === section.href ? (
          title
        ) : (
          <Link href={section.href}>
            {title}
          </Link>
        )}
      </PageTitle>
      <SectionTitle className="text-white m-0">{section.heading}</SectionTitle>
    </>
  );
}
