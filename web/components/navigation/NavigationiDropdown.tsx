import { NavGroup } from "@/components/navigation/navigation"
import { DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import NavigationLink from "./NavigationLink"


type NavigationiDropdownProps = Readonly<{
  item: NavGroup;
  pathname: string;
  mobile: boolean;
  className: string;
}>

export function NavigationiDropdown({ item: { label, children }, pathname, className }: NavigationiDropdownProps) {

  const css = className;
  console.log("css", css)
  return (
    <>
      <DropdownMenuTrigger render={
        <Button className={"p-0"} />
      }>
        <span className={css}>{label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className={"w-auto min-w-2xs"}>
        <DropdownMenuGroup>
          {
            children.map((item) => {
              return (
                <DropdownMenuItem key={item.label + item.href} className={css}>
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
