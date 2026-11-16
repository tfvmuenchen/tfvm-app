import { Header } from "@/components/layout/header/Headers";
import MainContent from "@/components/layout/MainContent";
import { Footer } from "@/components/layout/footer/Footer";
import { Brand } from "@/components/layout/header/Brand";

type SiteFrameProps = Readonly<{
  children: React.ReactNode;
  shortBrand?: boolean;
}>;

export function SiteFrame({ children, shortBrand = false }: SiteFrameProps) {
  return (
    <>
      <Header>
        <Brand short={shortBrand} />
      </Header>
      <MainContent>
        {children}
      </MainContent>
      <Footer />
    </>
  )
}
