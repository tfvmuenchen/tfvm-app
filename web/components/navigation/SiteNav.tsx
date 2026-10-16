import { cn } from 'cn';
import { BasicLayout } from '../layout/ColsLayout';
import { NavigationItems } from './NavigationItems';
import { fetchNavigation } from '@/lib/cms';
import { toPublicPath } from '@/lib/paths';
import { isNavGroup, type NavItem } from '@/types/navigation';

type SiteNavProps = Readonly<{
  sticky?: boolean;
}>

function withPublicHrefs(items: NavItem[]): NavItem[] {
  return items.map((item) =>
    isNavGroup(item)
      ? {
          ...item,
          children: item.children.map((child) => ({
            ...child,
            href: toPublicPath(child.href),
          })),
        }
      : { ...item, href: toPublicPath(item.href) },
  )
}

export async function SiteNav({ sticky = false }: SiteNavProps) {
  let navigation;
  try {
    const { data } = await fetchNavigation()
    navigation = withPublicHrefs(data)

  } catch (error) {
    console.error('navigation fucked up', error);
  }
  return (
    <div className={cn(
      "hidden",
      "md:block",
      'mb-10',
      'bg-brand',
      sticky && 'sticky top-0 z-10',
    )}>
      <BasicLayout className='relative text-black'>
        <nav
          aria-label="Hauptnavigation"
          className={cn(
            "flex",
            "gap-16",
            "text-4xl",
          )}
        >

          <NavigationItems navigation={navigation} />

        </nav>
      </BasicLayout>
    </div>
  )
}



