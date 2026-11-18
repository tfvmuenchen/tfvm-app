import { cn } from "cn"

export const linkBaseCss = cn(
  "mt-0",
  "whitespace-nowrap",
  "text-white",
  "cursor-pointer",
  "font-medium",
  "font-brand",
)

export const desktopLinkCss = cn(
  linkBaseCss,
  cn(
    "md:text-base",
    "xl:text-lg",
    "3xl:text-2xl",
  ),
)

export const mobileLinkCss = cn(
  linkBaseCss,
  cn(
    "text-xl",
    "text-brand",
    "mt-2",
  ),
)

export const indicatorCss = cn(
  "absolute",
  "-left-9",
  "top-3",
  "w-5",
  "text-brand",
  "stroke-4",
)
