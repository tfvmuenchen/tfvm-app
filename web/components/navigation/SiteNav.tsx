import clsx from 'clsx';
import { BasicLayout } from '../layout/ColsLayout';
import { NavigationItems } from './NavigationItems';
import { fetchNavigation } from '@/lib/cms';

type SiteNavProps = Readonly<{
  sticky?: boolean;
}>

export async function SiteNav({ sticky = false }: SiteNavProps) {
  let navigation;
  try {
    const { data } = await fetchNavigation()
    navigation = data

  } catch (error) {
    console.error('navigation fucked up', error);
  }
  return (
    <div className={clsx(
      "hidden",
      "md:block",
      'mb-10',
      'bg-brand',
      sticky && 'sticky top-0 z-10',
    )}>
      <BasicLayout className='relative text-black'>
        <nav
          aria-label="Hauptnavigation"
          className={clsx(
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



