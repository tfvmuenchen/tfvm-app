import Link from 'next/link'

export default function NewsNotFound() {
  return (
    <section>
      <p className="status error text-white">Beitrag nicht gefunden.</p>
      <Link href="/news" className="text-brand">
        Zurück zu den News
      </Link>
    </section>
  )
}
