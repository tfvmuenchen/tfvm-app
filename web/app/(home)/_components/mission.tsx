import { SectionTitle } from "@/components/ui/section-title";
import { withLineBreaks } from "@/lib/lineBreaks";
import Image from "next/image";


type MissionProps = Readonly<{
  title: string
  headline: string
  description: string
}>

export function Mission({ title, headline, description }: MissionProps) {
  return (
    <section data-layout="mission">
      <SectionTitle iconColor='bg-black'>
        {title}
      </SectionTitle>
      <section className="flex flex-col md:flex-row gap-4 sm:gap-10 md:gap-16 items-center-safe">
        <Image
          src={"/assets/images/tfvm-logo.svg"}
          alt="Logo des TFV München"
          width={0}
          height={0}
          sizes="(min-width: 1024px) 50, 100"
          style={{ width: "160px", height: "auto" }}
          className="mt-4 mb-0 md:mt-0"
        />
        <article>
          <h2 className="mt-2 md:mt-0 font-brand">{headline}</h2>
          <p className='font-brand font-medium text-2xl mt-2 md:mt-5 mb-16'>
            {withLineBreaks(description)}
          </p>

        </article>

      </section>
    </section>
  )
};
