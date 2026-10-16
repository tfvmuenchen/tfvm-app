import { NavGroup } from "@/types/navigation"
import { DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import NavigationLink from "./NavigationLink"
import { cn } from "cn"


type NavigationiDropdownProps = Readonly<{
  item: NavGroup;
  pathname: string;
  mobile: boolean;
  className: string;
}>

export function NavigationiDropdown({ item: { label, children }, pathname, className }: NavigationiDropdownProps) {

  const css = className;

  return (
    <>
      <DropdownMenuTrigger render={
        <Button variant={"mainMenu"} className={css} />
      }>
        {label}
      </DropdownMenuTrigger>
      <DropdownMenuContent className={"w-auto min-w-2xs"}>
        <DropdownMenuGroup>
          {
            children.map((item) => {
              return (
                <DropdownMenuItem key={item.label + item.href}>
                  <NavigationLink item={item} pathname={pathname} className={css} sub />
                </DropdownMenuItem>
              )
            }
            )
          }

        </DropdownMenuGroup>
      </DropdownMenuContent>
    </>
  )
}
