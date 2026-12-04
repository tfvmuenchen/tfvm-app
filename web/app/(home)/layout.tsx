import { SiteFrame } from "@/components/layout/SiteFrame";

type LayoutProps = Readonly<{ children: React.ReactNode }>;

export default function Layout({ children }: LayoutProps) {
  return (
    <SiteFrame home>
      {children}
    </SiteFrame>
  )
}
