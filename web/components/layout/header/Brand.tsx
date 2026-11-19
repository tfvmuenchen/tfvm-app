import { cn } from "cn";
import { SectionTitle } from "@/components/ui/section-title";

type LockupProps = Readonly<{
  className?: string;
  children: React.ReactNode;
}>;

function BrandLockup({ className: css, children }: LockupProps) {
  return (
    <div className={cn(
      'h-32',
      'flex',
      'items-center',
      'w-full',
      'font-brand',
      'font-semibold',
      'text-5xl',
    )}>
      <section className={cn(
        "h-full",
        "flex",
        "items-center",
        "gap-8",
        css,
      )}>
        <div className="flex flex-col gap-3">
          {children}
        </div>
      </section>
    </div>
  );
}

const clubTitle = (
  <span className="text-2xl text-brand font-sans mb-4">Tischfussballvereinigung München e.V</span>
);

const slogan = <h1 className="text-7xl leading-16 text-white mb-9">Vier Stangen. Zwei Tore.<br />Eine Leidenschaft.</h1>

const subSlogan = (
  <SectionTitle>
    Tischfussball aus der Landeshauptstadt
  </SectionTitle>
);

type BrandProps = Readonly<{
  className?: string;
}>;

export function Brand({ className }: BrandProps) {
  return (
    <BrandLockup className={className}>
      {clubTitle}
    </BrandLockup>
  );
}

export function HomeBrand({ className }: BrandProps) {
  return (
    <BrandLockup className={className}>
      {clubTitle}
      {slogan}
      {subSlogan}
    </BrandLockup>
  );
}
