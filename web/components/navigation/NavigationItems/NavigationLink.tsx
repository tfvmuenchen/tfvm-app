
import { NavLink } from "@/components/navigation/navigation";
import { cn } from "cn";
import Link from "next/link";
import React, { JSX } from "react";

type NavigationLinkProps = Readonly<{
  item: NavLink;
  pathname: string;
  className: string;
  indicator?: () => JSX.Element;
  sub?: boolean;
  toggleOffcanvas?: () => void
}>

export default function NavigationLink({
  item,
  pathname,
  className: css,
  sub = false,
  indicator: Indicator,
  toggleOffcanvas
}: NavigationLinkProps) {
  const active = item.href === pathname
  return (
    <>
      {Indicator && active && <Indicator />}
      <Link href={item.href}
        target={item.external ? "_blank" : "_self"}
        className={cn(
          css,
          active && "font-bold",
          sub && "text-md text-white",
        )}
        onClick={toggleOffcanvas}
      >
        {item.label}
      </Link>
    </>
  )
};
