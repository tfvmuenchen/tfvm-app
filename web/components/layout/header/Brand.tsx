import { cn } from "cn";
import { SectionHeading } from "@/components/layout/header/SectionHeading";
import type { NavItem } from "@/components/navigation/navigation";

type BrandProps = Readonly<{
  className?: string;
  navigation: Promise<{ data: NavItem[] }>;
}>;

type BrandClubTitleProps = Readonly<{
  className?: string;
}>;

export function BrandClubTitle({ className: css }: BrandClubTitleProps) {
  return (
    <span
      data-layout="Brand:club-title"
      className={cn("text-lg md:text-2xl text-brand font-sans px-12 md:px-0", css)}
    >
      Tischfussballvereinigung München e.V
    </span>
  );
}

export function Brand({ className: css, navigation }: BrandProps) {
  return (

    <section
      data-layout="Brand:title-wrapper"
      className={cn(
        'w-full',
        "h-full",
        "flex flex-col",
        "justify-between",
        "gap-3",
        'font-brand',
        'font-semibold',
        css,
      )}>
      <BrandClubTitle className="mt-4 hidden nav-wide:block" />
      <SectionHeading navigation={navigation} />
    </section>
  );
}
