import { SectionTitle } from '@/components/ui/section-title'
import { withLineBreaks } from '@/lib/lineBreaks'
import Image from 'next/image'

type MissionProps = Readonly<{
  title: string
  headline: string
  description: string
}>

export function Mission({ title, headline, description }: MissionProps) {
  return (
    <section data-layout="mission">
      {title && <SectionTitle iconColor="bg-black">{title}</SectionTitle>}
      <section className="flex flex-col md:flex-row gap-4 sm:gap-10 md:gap-16 items-center-safe md:items-start">
        <Image
          src={'/assets/images/tfvm-logo.svg'}
          alt="Logo des TFV München"
          width={189}
          height={258}
          className="mt-4 mb-0 h-auto w-32 shrink-0 md:mt-0 lg:w-40"
        />
        {(headline || description) && (
          <article>
            {headline && <h2 className="mt-2 md:mt-0 font-brand">{headline}</h2>}
            {description && (
              <p className="font-brand font-medium text-2xl mt-2 md:mt-5 mb-16">
                {withLineBreaks(description)}
              </p>
            )}
          </article>
        )}
      </section>
    </section>
  )
}
