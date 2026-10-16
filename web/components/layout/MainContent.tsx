import { cn } from "cn";

type MainProps = Readonly<{ children: React.ReactNode }>;

export default function MainContent({ children }: MainProps) {
  return (
    <main className={cn(
      'grow',
      'text-xl',
      'text-white',
      'border-b-8',
      'border-brand',
      'my-2',
      'relative',
    )}>
      {children}
    </main>
  )
};
