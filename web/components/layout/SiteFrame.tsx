import { Header } from "@/components/layout/header/Headers";
import MainContent from "@/components/layout/MainContent";
import { Footer } from "@/components/layout/footer/Footer";
import { Brand } from "@/components/layout/header/Brand";
import { fetchNavigation } from "@/lib/cms";
import { loadSiteCopy } from "@/lib/siteCopy";

type SiteFrameProps = Readonly<{
  children: React.ReactNode;
  home?: boolean;
}>;

export function SiteFrame({ children, home = false }: SiteFrameProps) {
  const navigation = fetchNavigation();

  // The site copy is read further down, inside components the routes only render once
  // their own fetch has resolved. Starting it here puts it alongside the navigation
  // request instead of after the page or post. `loadSiteCopy` handles its own failure.
  void loadSiteCopy();

  return (
    <section data-layout="site-frame">
      <Header home={home} navigation={navigation}>
        <Brand navigation={navigation} />
      </Header>
      <MainContent>
        {children}
      </MainContent>
      <Footer />
    </section>
  );
}
