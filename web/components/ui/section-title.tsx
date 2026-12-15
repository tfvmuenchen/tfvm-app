import { cn } from "cn";
import { ReactNode } from "react"

type SectionTitleProps = Readonly<{
  children: ReactNode;
  className?: string;
  iconColor?: string;
}>
export function SectionTitle({ children, className: css = "", iconColor }: SectionTitleProps) {
  return (
    <p
      data-layout="section-title"
      className={cn(
        "flex",
        "items-center",
        "gap-4",
        "text-2xl",
        "sm:text-3xl",
        "md:text-3xl",
        "font-brand",
        "mb-0",
        "font-normal",
        "mb-5",
        css
      )}>
      <span aria-hidden className={cn(
        "h-1 w-4 md:w-8 shrink-0 bg-brand",
        iconColor,
      )} />
      {children}
    </p>
  )

}
