import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { ContentHeader } from "./Headers";

type BrandProps = Readonly<{ className?: string; }>

export function Brand({ className: css }: BrandProps) {
  return (
    <ContentHeader>
      <section className={clsx(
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
            width={100}
            height={100}
          />
        </Link>
        <div className="flex gap-3">
          <h1 className="text-6xl">TFVM</h1>
          <span className='text-lg'>Tischfussballvereinigung München</span>
        </div>
      </section>
    </ContentHeader>
  )

};
