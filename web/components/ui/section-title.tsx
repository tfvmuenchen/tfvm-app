import { ReactNode } from "react"

type SectionTitleProps = Readonly<{
  children: ReactNode;
}>
export function SectionTitle({ children }: SectionTitleProps) {
  return (
    <p className="flex items-center gap-4 text-3xl font-brand mb-5 font-normal">
      <span aria-hidden className="h-1 w-8 shrink-0 bg-brand" />
      {children}
    </p>
  )

}