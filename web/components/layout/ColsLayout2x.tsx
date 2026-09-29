import React from 'react';



export function ColsLayout2x({ children }: { children: React.ReactNode; }) {
  return (
    <div className='flex lg:w-7xl mx-auto gap-32 '>
      {children}
    </div>
  );
}
