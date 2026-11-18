import { NavGroup } from "@/components/navigation/navigation"
import { DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../../ui/dropdown-menu"
import { Button } from "../../ui/button"
import NavigationLink from "./NavigationLink"
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import { cn } from "cn"



type NavigationiDropdownProps = Readonly<{
  open: boolean;
  item: NavGroup;
  pathname: string;
  mobile: boolean;
  className: string;
}>

export function NavigationDropdown({ item: { label, children }, open, pathname, className }: NavigationiDropdownProps) {
  const css = className;
  const buttonEqualsText = "h-auto min-h-0 p-0 bg-transparent rounded-none "
  return (
    <>
      <DropdownMenuTrigger render={
        <Button className={buttonEqualsText} />
      }>
        <span className={cn(
          css,
          "leading-0",
          "flex",
          "items-center"
        )}>

          {label} {
            open ? <ChevronUpIcon /> : <ChevronDownIcon />
          }
        </span>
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
