import { NavLink } from "@/components/navigation/navigation";
import { indicatorCss } from "@/components/navigation/navStyles";
import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

type NavigationLinkProps = Readonly<{
  item: NavLink;
  pathname: string;
  className: string;
  showIndicator?: boolean;
  toggleOffcanvas?: () => void
}>

export function NavigationLink({
  item,
  pathname,
  className: css,
  showIndicator = false,
  toggleOffcanvas
}: NavigationLinkProps) {
  const active = item.href === pathname
  return (
    <>
      {showIndicator && active && <ChevronRight className={indicatorCss} />}
      <Link href={item.href}
        target={item.external ? "_blank" : "_self"}
        className={cn(
          css,
          active && "text-brand",
        )}
        onClick={toggleOffcanvas}
      >
        {item.label}
      </Link>
    </>
  )
};
