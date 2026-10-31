export interface ContactMessage {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactErrors = Partial<Record<keyof ContactMessage, string>>

const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT?.trim() || null

export const isContactConfigured = () => ENDPOINT !== null

export function validateContact(v: ContactMessage): ContactErrors {
  const errors: ContactErrors = {}
  if (v.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) errors.email = 'Please enter a valid email address.'
  if (v.subject.trim().length < 3) errors.subject = 'Please add a short subject.'
  if (v.message.trim().length < 10) errors.message = 'Please write at least 10 characters.'
  return errors
}

/** Posts JSON to NEXT_PUBLIC_CONTACT_ENDPOINT (Formspree-compatible). Throws unless the service accepts the message. */
export async function sendContactMessage(message: ContactMessage): Promise<void> {
  if (!ENDPOINT) throw new Error('Contact endpoint is not configured')
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(message),
  })
  if (!response.ok) throw new Error(`Contact endpoint responded with ${response.status}`)
}
