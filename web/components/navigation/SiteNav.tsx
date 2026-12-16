import { cn } from 'cn';
import { AsyncBoundary } from '@/components/errorBoundary/AsyncBoundary';
import { fetchNavigation } from '@/lib/cms';
import { BasicLayout } from '../layout/ColsLayout';
import { DesktopNav } from './DesktopNav';
import { MobileNav } from './MobileNav';
import NavigationLoadError from './NavigationLoadError';
import type { NavItem } from './navigation';
import { withPublicHrefs } from './withPublicHrefs';

type NavigationPromise = Promise<{ data: NavItem[] }>

type SiteNavProps = Readonly<{
  sticky?: boolean;
  mobile?: boolean;
  navigation?: NavigationPromise;
}>

export function SiteNav({ sticky = false, mobile = false, navigation }: SiteNavProps) {
  return (
    <div
      data-layout="site-nav"
      className={cn(
        mobile ? "block" : "hidden",
        "nav-wide:block",
        "nav-wide:py-4",
        "nav-wide:bg-background-ink",
        sticky && 'sticky top-0 z-10',
      )}>
      <BasicLayout className='relative'>
        <AsyncBoundary loading="Navigation wird geladen …" error={NavigationLoadError}>
          <NavigationData mobile={mobile} source={navigation} />
        </AsyncBoundary>
      </BasicLayout>
    </div>
  )
}

async function NavigationData({ mobile, source }: Readonly<{ mobile: boolean; source?: NavigationPromise }>) {
  const { data } = await (source ?? fetchNavigation())
  const navigation = withPublicHrefs(data)

  return (
    <nav aria-label="Hauptnavigation">
      {mobile
        ? <MobileNav navigation={navigation} />
        : (

          <DesktopNav navigation={navigation} />
        )
      }
    </nav>
  )
}
