
import { NavLink } from "@/types/navigation";
import { clsx } from "clsx";
import Link from "next/link";

type NavigationLinkProps = Readonly<{
  item: NavLink;
  pathname: string;
  mobile: boolean;
}>

export default function NavigationLink({ item, pathname, mobile }: NavigationLinkProps) {
  return (
    <Link href={item.href}
      target={item.external ? "_blank" : "_self"}
      className={clsx(
        "whitespace-nowrap",
        "text-black",
        mobile ? "text-xl" : "text-2xl",
        mobile ? "font-sans" : "font-brand",
        mobile ? "mt-16" : "mt-0",
        item.href === pathname && "font-bold"
      )}>
      {item.label}
    </Link>
  )
};
