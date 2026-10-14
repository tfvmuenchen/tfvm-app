
import clsx from 'clsx';
import React from 'react';

type ColsLayoutProps = Readonly<{
  children: React.ReactNode;
  className?: string;
}>

export function ColsLayout({ children, className: css }: ColsLayoutProps) {
  return (
    <BasicLayout className={clsx(
      'grid',
      'grid-cols-1',
      'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]',
      'mb-8',
      'gap-24',
      css
    )}>
      {children}
    </BasicLayout>
  );
}
export function BasicLayout({ children, className: css }: ColsLayoutProps) {
  return (
    <div className={clsx(
      'max-w-full',
      'lg:w-7xl',
      'mx-auto',
      'px-8 md:px-10',
      css
    )}>
      {children}
    </div>
  );
}

type ScrollbarLayoutProps = Readonly<{ children: React.ReactNode }>;

export function ScrollbarLayout({ children }: ScrollbarLayoutProps) {
  return (
    <div className='box-content w-[calc(100vw-25px)]'>
      {children}
    </div>
  )
}