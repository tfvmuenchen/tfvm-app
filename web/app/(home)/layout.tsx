import { HomeBrand } from "@/components/layout/header/Brand";
import { SiteFrame } from "@/components/layout/SiteFrame";
import { loadSiteCopy } from "@/lib/siteCopy";

type LayoutProps = Readonly<{ children: React.ReactNode }>;

export default async function Layout({ children }: LayoutProps) {
  const site = await loadSiteCopy();

  return (
    <SiteFrame brand={
      <HomeBrand heroTitle={site.heroTitle} heroSubtitle={site.heroSubtitle} />
    }>
      {children}
    </SiteFrame>
  );
}
