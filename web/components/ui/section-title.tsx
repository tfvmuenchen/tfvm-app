import { cn } from "cn";
import { ReactNode } from "react"

type SectionTitleProps = Readonly<{
  children: ReactNode;
  className?: string;
}>
export function SectionTitle({ children, className: css = "" }: SectionTitleProps) {
  return (
    <p className={cn(
      "flex",
      "items-center",
      "gap-4",
      "text-3xl",
      "font-brand",
      "mb-0",
      "font-normal",
      "mb-5",
      css
    )}>
      <span aria-hidden className="h-1 w-8 shrink-0 bg-brand" />
      {children}
    </p>
  )

}