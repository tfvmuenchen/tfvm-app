import { Header } from "@/components/layout/header/Headers";
import MainContent from "@/components/layout/MainContent";
import { Footer } from "@/components/layout/footer/Footer";
import { Brand } from "@/components/layout/header/Brand";
import { fetchNavigation } from "@/lib/cms";

type SiteFrameProps = Readonly<{
  children: React.ReactNode;
  home?: boolean;
}>;

export function SiteFrame({ children, home = false }: SiteFrameProps) {
  const navigation = fetchNavigation();

  return (
    <>
      <Header home={home} navigation={navigation}>
        <Brand home={home} navigation={navigation} />
      </Header>
      <MainContent>
        {children}
      </MainContent>
      <Footer />
    </>
  );
}
