import { Suspense } from 'react';
import { cn } from 'cn';
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary';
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
        <ErrorBoundary fallback={NavigationLoadError}>
          <Suspense fallback={"Loading navigation..."}>
            <NavigationData mobile={mobile} source={navigation} />
          </Suspense>
        </ErrorBoundary>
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
