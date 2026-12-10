import { NavLink, opensInNewWindow } from "@/components/navigation/navigation";
import { cn } from "cn";
import Link from "next/link";

type NavigationLinkProps = Readonly<{
  item: NavLink;
  pathname: string;
  className: string;
  toggleOffcanvas?: () => void
}>

export function NavigationLink({
  item,
  pathname,
  className: css,
  toggleOffcanvas
}: NavigationLinkProps) {
  const active = item.href === pathname
  const newWindow = opensInNewWindow(item)
  return (
    <Link href={item.href}
      target={newWindow ? "_blank" : "_self"}
      rel={newWindow ? "noopener noreferrer" : undefined}
      className={cn(
        css,
        active && "text-brand",
      )}
      aria-current={active ? "page" : undefined}
      onClick={toggleOffcanvas}
    >
      {item.label}
    </Link>
  )
};
