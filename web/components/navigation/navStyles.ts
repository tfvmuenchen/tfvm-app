import { cn } from "cn"

export const linkBaseCss = cn(
  "mt-0",
  "whitespace-nowrap",
  "text-white",
  "cursor-pointer",
  "font-medium",
)

export const desktopLinkCss = cn(
  linkBaseCss,
  cn(
    "md:text-base",
    "xl:text-lg",
    "3xl:text-2xl",
  ),
  "hover:text-brand",
  "focus-visible:text-brand",
)

export const mobileLinkCss = cn(
  linkBaseCss,
  "block",
  "py-2",
  "text-base",
  "leading-snug",
  "hover:text-brand",
  "aria-[current=page]:font-bold",
  "aria-[current=page]:text-brand",
)

/** Group labels have no page of their own, so they stay quieter than the links. */
export const mobileGroupLabelCss = cn(
  "block",
  "py-2",
  "text-base",
  "leading-snug",
  "font-medium",
  "whitespace-nowrap",
  "cursor-default",
  "text-white/60",
)
