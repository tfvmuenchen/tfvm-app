import clsx from "clsx"
import Link from "next/link"
import { usePathname } from "next/navigation"

type NavigationItemsProps = Readonly<{ mobile?: boolean }>


/**
 * 
 * Todo: Does this have to be a client - is there another way?
 * 
 */

export function NavigationItems({ mobile = false }: NavigationItemsProps) {
  const pathname = usePathname()
  const items = [
    {
      label: 'Start',
      href: '/',
      isActive: pathname === '/'
    },
    {
      label: 'News',
      href: '/news',
      isActive: pathname === '/news' || pathname.startsWith('/news/')
    },
  ]

  return (
    <ul className={clsx(
      "flex",
      mobile ? "text-xl" : "text-2xl",
      mobile ? "font-sans" : "font-brand",
      mobile ? "flex-col" : "flex-row",
      mobile ? "gap-4" : "gap-12",
      mobile ? "mt-16" : "mt-0",
    )}>
      {items.map((item) =>
        <li key={item.href}>
          <Link href={item.href} className={item.isActive ? 'font-bold' : 'font-normal'}>
            {item.label}
          </Link>
        </li>
      )}
    </ul>
  )
}