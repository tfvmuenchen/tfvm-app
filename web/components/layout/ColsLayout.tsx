
import { cn } from 'cn';
import React from 'react';
import { Card } from './card/Card';

type ColsLayoutProps = Readonly<{
  children: React.ReactNode;
  className?: string;
  card?: boolean;
  attr?: "basic-layout" | "cols-layout"
}>

export function ColsLayout({ children, className: css, card = true }: ColsLayoutProps) {

  const layoutCss = cn(
    'grid',
    'grid-cols-1',
    'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]',
    'mb-8',
    'gap-1',
    'sm:gap-2',
    'md:gap-8',
    'lg:gap-12',
    'xl:gap-24',
    css
  )

  if (card) {
    return (
      <BasicLayout attr='cols-layout'>
        <Card className={cn(layoutCss, "p-16")}>
          {children}
        </Card>
      </BasicLayout>
    );
  }

  return (
    <BasicLayout attr='cols-layout' className={layoutCss}>
      {children}
    </BasicLayout>
  );
}
export function BasicLayout({ children, className: css, attr = "basic-layout" }: ColsLayoutProps) {
  return (
    <div
      data-layout={attr}
      className={cn(
        "container",
        'max-w-screen-3xl',
        'mx-auto',
        'px-0',
        // 'md:px-4',
        // 'lg:px-16',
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