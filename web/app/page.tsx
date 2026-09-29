import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <section>
      <h1>Tischfussballvereinigung München</h1>
      <p>
        Dies ist die Next.js-Vorschau. Die öffentliche Website läuft weiter über
        das October-Theme, bis der Umstieg erfolgt.
      </p>
      <p>
        <Link href="/news">Aktuelle News anzeigen</Link>
      </p>
    </section>
  )
}
