'use client'

import { NavGroup, NavItem, isNavGroup, opensInNewWindow } from '@/components/navigation/navigation'
import { NavigationLink } from '@/components/navigation/NavigationLink'
import { desktopLinkCss } from '@/components/navigation/navStyles'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from 'cn'
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const wrapperCss = cn(
  'flex',
  'items-stretch',
  'flex-nowrap',
  'flex-row',
  'gap-x-[1.2%]',
  'gap-y-[0]',
  'py-[1px]',
  'min-h-15',
)

const listCss = cn('flex', 'items-center', 'relative')

const buttonEqualsText = cn(
  'h-auto',
  'min-h-0',
  'p-0',
  'bg-transparent',
  'rounded-none',
  'hover:bg-transparent',
)

type DesktopNavProps = Readonly<{
  navigation: NavItem[]
}>

export function DesktopNav({ navigation }: DesktopNavProps) {
  const pathname = usePathname()

  return (
    <ul className={wrapperCss}>
      {navigation.map((item) => (
        <li key={item.label} className={listCss}>
          {isNavGroup(item) ? (
            <NavDropdown item={item} pathname={pathname} />
          ) : (
            <NavigationLink item={item} pathname={pathname} className={desktopLinkCss} />
          )}
        </li>
      ))}
    </ul>
  )
}

type NavDropdownProps = Readonly<{
  item: NavGroup
  pathname: string
}>

function NavDropdown({ item: { label, children }, pathname }: NavDropdownProps) {
  const [open, setOpen] = useState(false)
  const childActive = children.some((child) => child.href === pathname)
  const highlighted = open || childActive

  return (
    <DropdownMenu onOpenChange={setOpen}>
      <DropdownMenuTrigger render={<Button className={buttonEqualsText} />}>
        <span
          className={cn(
            desktopLinkCss,
            'leading-0',
            'flex',
            'items-center',
            'group-focus-visible/button:text-brand',
            highlighted && 'text-brand',
          )}
        >
          {label}{' '}
          {open ? (
            <ChevronUpIcon className="stroke-brand" />
          ) : (
            <ChevronDownIcon className={cn(childActive && 'stroke-brand')} />
          )}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className={'w-auto min-w-2xs'}>
        <DropdownMenuGroup>
          {children.map((child) => {
            const newWindow = opensInNewWindow(child)
            return (
              <DropdownMenuLinkItem
                key={child.label + child.href}
                closeOnClick
                render={
                  <Link
                    href={child.href}
                    target={newWindow ? '_blank' : '_self'}
                    rel={newWindow ? 'noopener noreferrer' : undefined}
                  />
                }
                className={cn(desktopLinkCss, child.href === pathname && 'font-bold text-brand')}
              >
                {child.label}
              </DropdownMenuLinkItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
