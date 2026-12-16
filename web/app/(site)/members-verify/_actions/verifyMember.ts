'use server'

import { verifyMember } from '@/lib/cms'

export type VerifyState =
  | { status: 'idle'; number?: undefined }
  | { status: 'found' | 'not-found' | 'error'; message: string; number: string }

const NOT_FOUND = 'Kein Mitspieler mit diesem Verfikations-Code gefunden'

export async function verifyMemberAction(
  _prev: VerifyState,
  formData: FormData,
): Promise<VerifyState> {
  const number = String(formData.get('verification_number') ?? '').trim()

  if (!/^T\d{5}$/.test(number)) {
    return {
      status: 'error',
      message: 'Bitte eine Verifizierungsnummer im Format T12345 eingeben',
      number,
    }
  }

  try {
    const { data } = await verifyMember(number)

    if (!data.found) {
      return { status: 'not-found', message: NOT_FOUND, number }
    }

    return {
      status: 'found',
      message: `Aktiver Mitspieler: ${data.member}, ${data.verification}`,
      number,
    }
  } catch {
    return { status: 'error', message: 'Ein Fehler ist aufgetreten', number }
  }
}
