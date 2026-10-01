import { InfoBlock } from '@/components/info-block/InfoBlock'
import { Card } from '@/components/layout/card/Card'
import { ColsLayout } from '@/components/layout/ColsLayout'
import { Brand } from '@/components/layout/header/brand'
import Link from 'next/link'
import { Header } from '@/components/layout/header/headers'
import MainContent from '@/components/layout/MainContent'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <Header >
        <Brand />
      </Header>
      <MainContent>
        <ColsLayout>
          <section>
            <Card>
              <p>
                Dies ist die Next.js-Vorschau. Die öffentliche Website läuft weiter über
                das October-Theme, bis der Umstieg erfolgt.
              </p>
            </Card>
            <Card>
              <p>
                <Link href="/news">Aktuelle News anzeigen</Link>
              </p>
            </Card>
          </section>
          <aside>
            <InfoBlock />
          </aside>
        </ColsLayout>

      </MainContent>
    </>
  )
}
