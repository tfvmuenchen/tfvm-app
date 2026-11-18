import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { ContentHeader } from "./Headers";

type BrandProps = Readonly<{
  className?: string;
  short?: boolean;
}>

export function Brand({ className: css, short = false }: BrandProps) {
  return (
    <ContentHeader>
      <section className={cn(
        "h-full",
        "flex",
        "items-center",
        "gap-8",
        css,
      )}>
        <Link href="/" className="brand">
          <Image
            src={"/assets/images/tfvm-logo.svg"}
            alt="Logo des TFV München"
            width={0}
            height={0}
            sizes="(min-width: 1024px) 50, 100"
            style={{ width: "100px", height: "auto" }}
          />
        </Link>
        <div className="flex gap-3">

          {!short
            ? <h1 className="text-6xl">TFV <span className='text-lg'>Tischfussballvereinigung München e.V</span></h1>
            : <h1 className="text-5xl">Tischfussball aus der Landeshauptstadt</h1>
          }

        </div>
      </section>
    </ContentHeader>
  )

};
