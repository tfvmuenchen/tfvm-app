import { Suspense } from 'react';
import { cn } from 'cn';
import ErrorBoundary from '@/components/errorBoundary/ErrorBoundary';
import { fetchNavigation } from '@/lib/cms';
import { BasicLayout } from '../layout/ColsLayout';
import { DesktopNav } from './DesktopNav';
import { MobileNav } from './MobileNav';
import NavigationLoadError from './NavigationLoadError';
import { withPublicHrefs } from './withPublicHrefs';
import Link from 'next/link';
import Image from 'next/image';

type SiteNavProps = Readonly<{
  sticky?: boolean;
  mobile?: boolean;
}>

export function SiteNav({ sticky = false, mobile = false }: SiteNavProps) {
  return (
    <div className={cn(
      mobile ? "block" : "hidden",
      // "bg-brand",
      "md:block",
      "md:py-4",
      "md:bg-black",
      sticky && 'sticky top-0 z-10',
    )}>
      <BasicLayout className='relative'>
        <ErrorBoundary fallback={NavigationLoadError}>
          <Suspense fallback={"Loading navigation..."}>
            <NavigationData mobile={mobile} />
          </Suspense>
        </ErrorBoundary>
      </BasicLayout>
    </div>
  )
}

async function NavigationData({ mobile }: Readonly<{ mobile: boolean }>) {
  const { data } = await fetchNavigation()
  const navigation = withPublicHrefs(data)

  return (
    <nav aria-label="Hauptnavigation" className="md:min[h-10.5]">
      {mobile
        ? <MobileNav navigation={navigation} />
        : (

          <DesktopNav navigation={navigation} />
        )
      }
    </nav>
  )
}
