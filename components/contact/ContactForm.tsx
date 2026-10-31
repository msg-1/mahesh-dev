'use client'

import { CheckCircle2, LoaderCircle, Send, TriangleAlert } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { profile } from '@/data/profile'
import { isContactConfigured, sendContactMessage, validateContact, type ContactErrors, type ContactMessage } from '@/lib/contact'

type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'too-fast' | 'not-configured'

const EMPTY: ContactMessage = { name: '', email: '', subject: '', message: '' }
const MIN_FILL_MS = 2500

function mailtoHref(v: ContactMessage) {
  const body = `${v.message}\n\n${v.name}\n${v.email}`
  return `mailto:${profile.email}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(body)}`
}

export function ContactForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [honeypot, setHoneypot] = useState('')
  const firstEdit = useRef<number | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    firstEdit.current ??= Date.now()
    setValues((v) => ({ ...v, [name]: value }))
    if (status !== 'idle' && status !== 'sending') setStatus('idle')
    if (errors[name as keyof ContactMessage]) setErrors((x) => ({ ...x, [name]: undefined }))
  }

  const onBlur = (e: { target: { name: string } }) => {
    const field = e.target.name as keyof ContactMessage
    if (values[field]) setErrors((x) => ({ ...x, [field]: validateContact(values)[field] }))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validateContact(values)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    if (!isContactConfigured()) {
      setStatus('not-configured')
      return
    }
    // Spam protection: bots fill the hidden field or submit the instant the page loads.
    if (honeypot || (firstEdit.current !== null && Date.now() - firstEdit.current < MIN_FILL_MS)) {
      setStatus('too-fast')
      return
    }
    setStatus('sending')
    try {
      await sendContactMessage(values)
      setValues(EMPTY)
      firstEdit.current = null
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-label="Contact form">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" name="name" autoComplete="name" value={values.name} error={errors.name} onChange={onChange} onBlur={onBlur} />
        <Field label="Email" name="email" type="email" autoComplete="email" value={values.email} error={errors.email} onChange={onChange} onBlur={onBlur} />
        <div className="sm:col-span-2">
          <Field label="Subject" name="subject" value={values.subject} error={errors.subject} onChange={onChange} onBlur={onBlur} />
        </div>
        <div className="sm:col-span-2">
          <Field label="Message" name="message" multiline value={values.message} error={errors.message} onChange={onChange} onBlur={onBlur} />
        </div>
      </div>

      {/* Hidden from people and assistive technology; only bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
          {status === 'sending' ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
          {status === 'sending' ? 'Sending' : 'Send Message'}
        </button>
      </div>
      <div aria-live="polite" className="mt-4 empty:mt-0">
        {status === 'sent' && (
          <Notice tone="success" title="Message sent.">Thanks for reaching out.</Notice>
        )}
        {status === 'failed' && (
          <Notice tone="error" title="Your message was not sent.">
            The service could not be reached. Your text is still here, so you can try again.
            {profile.email && <> Or <a className="underline" href={mailtoHref(values)}>send it by email</a>.</>}
          </Notice>
        )}
        {status === 'too-fast' && (
          <Notice tone="error" title="Your message was not sent.">That was very quick. Please wait a moment and try again.</Notice>
        )}
        {status === 'not-configured' && (
          <Notice tone="error" title="Your message was not sent.">
            This form is not connected to a delivery service yet.
            {profile.email ? (
              <> You can <a className="underline" href={mailtoHref(values)}>send it by email</a> instead.</>
            ) : (
              <> Your text is still here. Please use one of the other channels once they are listed.</>
            )}
          </Notice>
        )}
      </div>
    </form>
  )
}

function Notice({ tone, title, children }: { tone: 'success' | 'error'; title: string; children: React.ReactNode }) {
  const Icon = tone === 'success' ? CheckCircle2 : TriangleAlert
  return (
    <div
      data-notice={tone}
      className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${tone === 'success' ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-amber-400/40 bg-amber-400/10'}`}
    >
      <Icon className={`mt-0.5 size-4 shrink-0 ${tone === 'success' ? 'text-emerald-300' : 'text-amber-300'}`} aria-hidden="true" />
      <p><strong className="font-semibold">{title}</strong> {children}</p>
    </div>
  )
}

interface FieldProps {
  label: string
  name: keyof ContactMessage
  value: string
  error?: string
  type?: string
  autoComplete?: string
  multiline?: boolean
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  onBlur: (e: { target: { name: string } }) => void
}

function Field({ label, name, value, error, type = 'text', autoComplete, multiline, onChange, onBlur }: FieldProps) {
  const id = `contact-${name}`
  const common = {
    id,
    name,
    value,
    onChange,
    onBlur,
    required: true,
    'aria-required': true,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    className: 'field',
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {multiline ? <textarea rows={5} {...common} /> : <input type={type} autoComplete={autoComplete} {...common} />}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-[#ff9c9c]">{error}</p>}
    </div>
  )
}
