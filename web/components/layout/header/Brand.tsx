import { cn } from "cn";
import { SectionHeading } from "@/components/layout/header/SectionHeading";
import type { NavItem } from "@/components/navigation/navigation";

type BrandProps = Readonly<{
  className?: string;
  navigation: Promise<{ data: NavItem[] }>;
}>;

const clubTitle = (
  <span
    data-layout="Brand:club-title"
    className="text-2xl text-brand font-sans mt-4">Tischfussballvereinigung München e.V</span>
);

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
        'text-5xl',
        css,
      )}>
      {clubTitle}
      <SectionHeading navigation={navigation} />
    </section>
  );
}
