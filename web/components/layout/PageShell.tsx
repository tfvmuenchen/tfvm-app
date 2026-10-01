import clsx from "clsx";

type PageShellProps = Readonly<{ children: React.ReactNode }>;

export function PageShell({ children }: PageShellProps) {
  return (
    <div className={clsx(
      'flex',
      'flex-col',
      'min-h-dvh',
      'bg-black',
      'text-xl',
      'text-black',
    )}>
      {children}
    </div>
  )

}

