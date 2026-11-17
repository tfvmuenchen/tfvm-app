'use client'

import { useActionState } from 'react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { verifyMemberAction, type VerifyState } from '../_actions/verifyMember'

const initialState: VerifyState = { status: 'idle' }

export function VerifyForm() {
  const [state, formAction, pending] = useActionState(verifyMemberAction, initialState)

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label htmlFor="verification_number" className="font-bold">
        Verifizierungsnummer:
      </label>
      <input
        type="text"
        id="verification_number"
        name="verification_number"
        placeholder="T00000"
        defaultValue={state.number}
        required
        pattern="T\d{5}"
        title="Format: T gefolgt von 5 Ziffern (z.B. T12345)"
        className="border rounded-md px-3 py-2"
      />
      <Button type="submit" size="lg" disabled={pending} className="self-start">
        {pending ? 'Prüfe Verifizierung...' : 'Mitspieler verifizieren'}
      </Button>
      <div aria-live="polite">
        {state.status !== 'idle' && (
          <p
            className={cn(
              'p-4 rounded-md border font-bold text-white',
              state.status === 'found' ? 'bg-[#158358]' : 'bg-[#A80533]',
            )}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  )
}
