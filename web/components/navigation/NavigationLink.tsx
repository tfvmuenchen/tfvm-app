
import { NavLink } from "@/types/navigation";
import { cn } from "cn";
import Link from "next/link";

type NavigationLinkProps = Readonly<{
  item: NavLink;
  pathname: string;
  className: string;
  sub?: boolean;
}>

export default function NavigationLink({ item, pathname, className, sub = false }: NavigationLinkProps) {
  const css = className
  return (
    <Link href={item.href}
      target={item.external ? "_blank" : "_self"}
      className={cn(
        css,
        item.href === pathname && "font-bold",
        sub && "text-md text-white"
      )}
    >
      {item.label}

    </Link>
  )
};
