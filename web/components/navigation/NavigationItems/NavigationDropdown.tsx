import { NavGroup } from "@/components/navigation/navigation"
import { DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../../ui/dropdown-menu"
import { Button } from "../../ui/button"
import NavigationLink from "./NavigationLink"
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import { cn } from "cn"
import { useContext } from "react"
import { OffcanvasState, OffcanvasStateProps } from "@/components/layout/offcanvas/OffcanvasStateProvider"


type NavigationiDropdownProps = Readonly<{
  item: NavGroup;
  pathname: string;
  mobile: boolean;
  className: string;
}>

export function NavigationDropdown({ item: { label, children }, pathname, className }: NavigationiDropdownProps) {
  const { open } = useContext(OffcanvasState) as OffcanvasStateProps
  const css = className;
  const buttonEqualsText = "h-auto min-h-0 p-0"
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
            // TODO: does not work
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
