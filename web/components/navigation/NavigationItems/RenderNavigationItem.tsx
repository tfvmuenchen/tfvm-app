import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { cn } from "cn";
import { NavItem, isNavGroup } from "../navigation";
import { NavigationDropdown } from "./NavigationDropdown";
import NavigationLink from "./NavigationLink";
import { MobileGroupNavigation } from "./MobileGroupNavigation";

export type RenderNavigationItemProps = Readonly<{
  item: NavItem;
  pathname: string;
  mobile: boolean;
  css: string;
}>

export function RenderNavigationItem({
  item,
  pathname,
  mobile,
  css,
}: RenderNavigationItemProps) {

  const listCss = cn(
    "flex px-1.5",
    mobile && "flex-col"
  )

  if (isNavGroup(item) && mobile) {
    return (
      <MobileGroupNavigation
        item={item}
        pathname={pathname}
        css={css}
        listCss={listCss}
      />
    )
  }

  return (
    <li className={listCss}>
      {isNavGroup(item) ? (
        <DropdownMenu>
          <NavigationDropdown
            item={item}
            pathname={pathname}
            mobile={mobile}
            className={css}
          />
        </DropdownMenu>
      ) : (
        <NavigationLink
          item={item}
          pathname={pathname}
          className={css}
        />
      )}
    </li>
  )
}