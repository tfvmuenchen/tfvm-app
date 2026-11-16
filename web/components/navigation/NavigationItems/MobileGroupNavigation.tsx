import { cn } from "cn";
import { NavGroup } from "../navigation";
import NavigationLink from "./NavigationLink";
import { RenderNavigationItemProps } from "./RenderNavigationItem";
import { JSX } from "react";

export function MobileGroupNavigation({
  item,
  pathname,
  className: css,
  listCss,
  indicator: Indicator,
  toggleOffcanvas
}: Omit<RenderNavigationItemProps, "mobile" | "buttonEqualsText"> & {
  listCss: string;
  indicator?: () => JSX.Element;
  toggleOffcanvas?: () => void;
}) {

  return (
    <li className={cn(
      listCss,
      "relative",
      "before:absolute",
      "before:inset-y-1",
      "before:inset-x-1",
      "before:-left-3",
      "before:w-1",
      "before:bg-border",
      "before:content-['']"
    )}>
      <p className={cn(css, "text-white", "cursor-default")}>{item.label}</p>
      <ul>
        {(item as NavGroup).children.map((submenuItem) => {
          const active = submenuItem.href === pathname;

          return (
            <li key={`${item.label}:${submenuItem.label}`} className={listCss}>
              {Indicator && active && <Indicator />}
              <NavigationLink
                item={submenuItem}
                pathname={pathname}
                className={css}
                toggleOffcanvas={toggleOffcanvas ?? toggleOffcanvas}
              />
            </li>
          )
        }
        )}

      </ul>
    </li>
  )
} 