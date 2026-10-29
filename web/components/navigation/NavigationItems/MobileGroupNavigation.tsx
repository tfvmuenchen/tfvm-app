import { cn } from "cn";
import { NavGroup } from "../navigation";
import NavigationLink from "./NavigationLink";
import { RenderNavigationItemProps } from "./RenderNavigationItem";

export function MobileGroupNavigation({
  item,
  pathname,
  css,
  listCss,
}: Omit<RenderNavigationItemProps, "mobile" | "buttonEqualsText"> & { listCss: string; }) {
  return (
    <li className={cn(
      listCss,
      "relative before:absolute before:inset-y-1 before:inset-x-1 before:-left-3 before:w-[4px] before:bg-border before:content-['']"
    )}>
      <p className={cn(css, "text-white")}>{item.label}</p>
      <ul>
        {(item as NavGroup).children.map((submenuItem) =>
          <li key={`${item.label}:${submenuItem.label}`}>
            <NavigationLink
              item={submenuItem}
              pathname={pathname}
              className={css}
            />
          </li>
        )}

      </ul>
    </li>
  )
} 