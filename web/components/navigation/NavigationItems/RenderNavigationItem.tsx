import { cn } from "cn";
import { NavItem, isNavGroup } from "../navigation";
import NavigationLink from "./NavigationLink";
import { MobileGroupNavigation } from "./MobileGroupNavigation";
import { DropdownMenuControlled } from "./DropdownMenuControlled";
import { ChevronRight } from "lucide-react"
import { useContext } from "react";
import { OffcanvasState, OffcanvasStateProps } from "@/components/layout/offcanvas/OffcanvasStateProvider";

export type RenderNavigationItemProps = Readonly<{
  item: NavItem;
  pathname: string;
  mobile: boolean;
  className: string;
}>

export function RenderNavigationItem({
  item,
  pathname,
  mobile,
  className: css,
}: RenderNavigationItemProps) {

  const { handleToggle } = useContext(OffcanvasState) as OffcanvasStateProps;

  const listCss = cn(
    "flex",
    "relative",
    mobile && "flex-col"
  )

  const indicatorCss = cn(
    "absolute",
    "-left-9",
    "top-3",
    "w-5",
    "text-brand",
    "stroke-4",
  )

  if (isNavGroup(item) && mobile) {
    return (
      <MobileGroupNavigation
        item={item}
        pathname={pathname}
        className={css}
        listCss={listCss}
        indicator={() => <ChevronRight className={indicatorCss} />}
        toggleOffcanvas={mobile ? handleToggle : undefined}
      />
    )
  }

  return (
    <li className={listCss}>
      {isNavGroup(item) ? (
        <DropdownMenuControlled
          item={item}
          pathname={pathname}
          mobile={mobile}
          className={css}
        />

      ) : (
        <NavigationLink
          item={item}
          pathname={pathname}
          className={css}
          indicator={mobile ? () => <ChevronRight className={indicatorCss} /> : undefined}
          toggleOffcanvas={mobile ? handleToggle : undefined}
        />
      )}
    </li>
  )
}