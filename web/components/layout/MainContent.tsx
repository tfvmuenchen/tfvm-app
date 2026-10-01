import clsx from "clsx";

type MainProps = Readonly<{ children: React.ReactNode }>;

export default function MainContent({ children }: MainProps) {
  return (
    <main className={clsx(
      'grow',
      'text-xl',
      'text-white',
      'border-b-8',
      'border-brand',
      'my-2',
      // 'border-t-8',
      // 'border-trand',
    )}>
      {children}
    </main>
  )
};
