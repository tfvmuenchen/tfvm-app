import { cn } from 'cn'
import Image from 'next/image'
import React from 'react'
import { BasicLayout } from '../ColsLayout'
import { SiteNav } from '../../navigation/SiteNav'
import type { NavItem } from '../../navigation/navigation'

type HeaderProps = Readonly<{
  children: React.ReactNode
  navigation: Promise<{ data: NavItem[] }>
  home?: boolean
}>

export function Header({ children, navigation, home = false }: HeaderProps) {
  return (
    <>
      <SiteNav sticky navigation={navigation} />
      <header data-layout="header" className={cn('flex', 'flex-col', 'text-xl', 'text-white')}>
        <div
          data-layout="brand-wrapper"
          className={cn('relative', 'w-full', 'overflow-hidden', home ? 'md:h-84' : 'md:h-54')}
        >
          <Image
            src="/assets/images/tfvm-header.png"
            alt=""
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-center"
          />
          <BasicLayout className={cn('relative', 'z-10', 'h-full', 'px-4', 'py-3.5')}>
            {children}
          </BasicLayout>
        </div>
      </header>
    </>
  )
}
