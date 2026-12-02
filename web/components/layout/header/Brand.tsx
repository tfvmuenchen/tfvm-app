import { cn } from "cn";
import { PageTitle } from "@/components/layout/header/PageTitle";
import { SectionHeading } from "@/components/layout/header/SectionHeading";
import type { NavItem } from "@/components/navigation/navigation";
import { SectionTitle } from "@/components/ui/section-title";
import { withLineBreaks } from "@/lib/lineBreaks";
import { loadSiteCopy } from "@/lib/siteCopy";

type BrandProps = Readonly<{
  className?: string;
  home?: boolean;
  navigation: Promise<{ data: NavItem[] }>;
}>;

const clubTitle = (
  <span
    data-layout="Brand:club-title"
    className="text-2xl text-brand font-sans mt-4">Tischfussballvereinigung München e.V</span>
);

export async function Brand({ className: css, home = false, navigation }: BrandProps) {
  const site = home ? await loadSiteCopy() : null;

  return (

    <section
      data-layout="Brand:title-wrapper"
      className={cn(
        'w-full',
        "h-full",
        "flex flex-col",
        "justify-between",
        "gap-3",
        'font-brand',
        'font-semibold',
        'text-5xl',
        css,
      )}>
      {clubTitle}
      {site ? (
        <>
          <PageTitle>{withLineBreaks(site.heroTitle)}</PageTitle>
          <SectionTitle>{site.heroSubtitle}</SectionTitle>
        </>
      ) : (
        <SectionHeading navigation={navigation} />
      )}
    </section>
  );
}
