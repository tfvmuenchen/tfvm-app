'use client'

import clsx from 'clsx';
import { BasicLayout } from '../layout/ColsLayout';
import { NavigationItems } from './NavigationItems';

type SiteNavProps = Readonly<{
  sticky?: boolean;
}>

export function SiteNav({ sticky = false }: SiteNavProps) {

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
            "text-2xl",
          )}
        >
          <NavigationItems />
        </nav>
      </BasicLayout>
    </div>
  )
}



