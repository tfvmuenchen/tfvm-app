import { cn } from "cn";

type PageShellProps = Readonly<{ children: React.ReactNode }>;

export function PageShell({ children }: PageShellProps) {
  return (
    <div
      data-layout="page-shell"
      className={cn(
        'flex',
        'flex-col',
        'min-h-dvh',
        'text-xl',
      )}>
      {children}
    </div>
  )
}

