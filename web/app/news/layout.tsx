
import { ContentHeader, Header } from "@/components/layout/header/Headers";
import MainContent from "@/components/layout/MainContent";
import { Footer } from "@/components/layout/footer/Footer";
import { Brand } from "@/components/layout/header/Brand";

type LayoutProps = Readonly<{ children: React.ReactNode }>;

export default function Layout({ children }: LayoutProps) {
  return (
    <>
      <Header >
        <ContentHeader>
          <Brand />
        </ContentHeader>
      </Header>
      <MainContent>

        {children}
      </MainContent>
      <Footer />
    </>
  )
}