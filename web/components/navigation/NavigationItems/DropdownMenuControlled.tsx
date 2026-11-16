import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { NavigationDropdown } from "./NavigationDropdown";
import { RenderNavigationItemProps } from "./RenderNavigationItem";
import { NavGroup } from "../navigation";
import { useState } from "react";


export function DropdownMenuControlled({
  item,
  pathname,
  mobile,
  className: css,
}: Omit<RenderNavigationItemProps, 'item' | 'css'> & {
  item: NavGroup;
  className: string;
}) {
  const [open, setOpen] = useState(false)
  return (
    <DropdownMenu onOpenChange={setOpen}>
      <NavigationDropdown
        open={open}
        item={item}
        pathname={pathname}
        mobile={mobile}
        className={css}
      />
    </DropdownMenu>
  )
};
