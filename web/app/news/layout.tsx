
import { ContentHeader, Header } from "@/components/layout/header/headers";
import MainContent from "@/components/layout/MainContent";
import { NewsHeader } from "./page";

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
    </>
  )
}