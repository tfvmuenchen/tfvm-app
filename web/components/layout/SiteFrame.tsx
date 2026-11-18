import { Header } from "@/components/layout/header/Headers";
import MainContent from "@/components/layout/MainContent";
import { Footer } from "@/components/layout/footer/Footer";
import { Brand } from "@/components/layout/header/Brand";

type SiteFrameProps = Readonly<{
  children: React.ReactNode;
  brand?: React.ReactNode;
}>;

export function SiteFrame({ children, brand = <Brand /> }: SiteFrameProps) {
  return (
    <>
      <Header>{brand}</Header>
      <MainContent>
        {children}
      </MainContent>
      <Footer />
    </>
  );
}
