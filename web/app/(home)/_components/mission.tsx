import { SectionTitle } from "@/components/ui/section-title";
import { withLineBreaks } from "@/lib/lineBreaks";
import { SiteCopy } from "@/types/site";
import Image from "next/image";


type MissionProps = Readonly<{
  site: SiteCopy
}>

export function Mission({ site }: MissionProps) {
  return (
    <section>
      <SectionTitle iconColor='bg-black'>
        {site.missionTitle}
      </SectionTitle>
      <section className="flex gap-16 items-center-safe">
        <Image
          src={"/assets/images/tfvm-logo.svg"}
          alt="Logo des TFV München"
          width={0}
          height={0}
          sizes="(min-width: 1024px) 50, 100"
          style={{ width: "160px", height: "auto", margin: "0", marginTop: "-30px" }}
        />
        <article>
          <h2 className="mt-0 font-brand">{site.missionHeadline}</h2>
          <p className='font-brand font-medium text-2xl mt-5 mb-16'>
            {withLineBreaks(site.missionDescription)}
          </p>

        </article>

      </section>
    </section>
  )
};
