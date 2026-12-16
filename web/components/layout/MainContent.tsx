import { cn } from 'cn'

type MainProps = Readonly<{ children: React.ReactNode }>

export default function MainContent({ children }: MainProps) {
  return (
    <main
      data-layout="main-content"
      className={cn(
        'grow',
        'text-xl',
        'text-foreground',
        'border-b-8',
        'border-background-ink',
        'mb-2',
        'relative',
      )}
    >
      {children}
    </main>
  )
}
