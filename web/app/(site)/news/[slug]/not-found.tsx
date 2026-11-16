import Link from 'next/link'

export default function NewsNotFound() {
  return (
    <section>
      <p className="status error">Beitrag nicht gefunden.</p>
      <Link href="/news">Zurück zu den News</Link>
    </section>
  )
}
