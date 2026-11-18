'use server'

import { cn } from 'cn';
import { BasicLayout } from '../layout/ColsLayout';
import { NavigationSetup } from './NavigationSetup';

type SiteNavProps = Readonly<{
  sticky?: boolean;
  mobile?: boolean;
}>



export async function SiteNav({ sticky = false, mobile = false }: SiteNavProps) {
  return (
    <div className={cn(
      mobile ? "block" : "hidden",
      // "bg-brand",
      "border-y-2",
      "border-brand",
      "md:block",
      "md:py-4",
      "md:bg-brand-background",
      'mb-10',
      sticky && 'sticky top-0 z-10',
    )}>
      <BasicLayout className='relative'>
        <NavigationSetup mobile={mobile} />
      </BasicLayout>
    </div>
  )
}






