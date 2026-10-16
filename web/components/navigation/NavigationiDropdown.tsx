import { NavGroup } from "@/types/navigation"
import { DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import NavigationLink from "./NavigationLink"

type NavigationiDropdownProps = Readonly<{
  item: NavGroup;
  pathname: string;
  mobile: boolean;
}>

export function NavigationiDropdown({ item: { label, children }, pathname, mobile }: NavigationiDropdownProps) {

  return (
    <>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        {label} Trigger
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          {
            children.map((item) => {
              return (
                <DropdownMenuItem key={label}>
                  <NavigationLink item={item} pathname={pathname} mobile={mobile} />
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
