
import { ContentHeader, Header } from "@/components/layout/header/Headers";
import MainContent from "@/components/layout/MainContent";
import { NewsHeader } from "./page";
import { Footer } from "@/components/layout/footer/Footer";

type LayoutProps = Readonly<{ children: React.ReactNode }>;

export default function Layout({ children }: LayoutProps) {
  return (
    <>
      <Header >
        <ContentHeader>
          <NewsHeader />
        </ContentHeader>
      </Header>
      <MainContent>
        {children}
      </MainContent>
      <Footer />
    </>
  )
}