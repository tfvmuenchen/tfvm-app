import type { Metadata } from 'next'
import { ColsLayout } from '@/components/layout/ColsLayout'
import { VerifyForm } from './_components/VerifyForm'

export const metadata: Metadata = {
  title: { absolute: 'Mitglieder Verifizierung' },
  robots: { index: false },
}

export default function MembersVerifyPage() {
  return (
    <ColsLayout card={false}>
      <section>
        <h2>Verifizierungsnummer prüfen</h2>
        <VerifyForm />
      </section>
    </ColsLayout>
  )
}
