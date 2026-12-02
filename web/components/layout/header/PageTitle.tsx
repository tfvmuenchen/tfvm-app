import type { ReactNode } from "react";

type PageTitleProps = Readonly<{
  children: ReactNode;
}>;

export function PageTitle({ children }: PageTitleProps) {
  return <h1 className="text-7xl leading-16 text-white grow">{children}</h1>;
}
