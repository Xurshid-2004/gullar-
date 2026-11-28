import { useState, type FormEvent } from 'react'
import { ArrowRight, Clock, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react'
import { Facebook, Instagram } from './icons'
import { SITE } from '../data/site'
import { CATEGORIES } from '../data/catalog'
import { isValidEmail, normalizeUzPhone } from '../lib/format'
import { postJSON } from '../lib/api'
import { useToast } from '../context/ToastContext'
import { useUI } from '../context/UIContext'
import { Logo, NAV } from './Header'
import { Img, Reveal } from './ui'

/* ---------- Newsletter ---------- */

export function Newsletter() {
  const notify = useToast()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')
  const [trap, setTrap] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'loading') return
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setStatus('loading')
    try {
      await postJSON('/api/lead', { type: 'newsletter', email: email.trim(), website: trap })
      setStatus('done')
      setEmail('')
      notify('Thank you! You’re on the list 🌷')
    } catch (err) {
      setStatus('idle')
      notify(err instanceof Error ? err.message : 'Could not subscribe right now.', 'error')
    }
  }

  return (
    <section className="pb-20 sm:pb-28" aria-labelledby="newsletter-title">
      <div className="container-x">
        <Reveal className="relative overflow-hidden rounded-[2.5rem] bg-blush px-6 py-14 sm:px-14 sm:py-20">
          <Img
            id="1525310072745-f49212b5ac6d"
            alt=""
            ratio={3 / 4}
            sizes="40vw"
            className="absolute inset-y-0 right-0 hidden w-2/5 opacity-90 lg:block [&_img]:mix-blend-multiply"
          />
          <div className="relative max-w-xl">
            <p className="eyebrow">Newsletter</p>
            <h2 id="newsletter-title" className="heading mt-3">
              Get 10% off your <em className="text-rose italic">first plant</em>
            </h2>
            <p className="mt-4 text-muted">Seasonal collections, care tips and members-only offers — once a month, never spam.</p>
            {status === 'done' ? (
              <p className="mt-8 rounded-2xl bg-white/80 px-5 py-4 text-sage-dark" role="status">
                You’re subscribed. Check your inbox for your welcome code.
              </p>
            ) : (
              <form onSubmit={submit} noValidate className="mt-8">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label className="flex-1">
                    <span className="sr-only">Email address</span>
                    <input
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email address"
                      className={`field !rounded-full !py-3.5 ${error ? 'field-error' : ''}`}
                      aria-invalid={!!error}
                      aria-describedby={error ? 'newsletter-error' : undefined}
                      maxLength={254}
                    />
                  </label>
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={trap}
                    onChange={(e) => setTrap(e.target.value)}
                    className="hidden"
                    aria-hidden
                    name="website"
                  />
                  <button type="submit" className="btn-primary !py-3.5" disabled={status === 'loading'}>
                    {status === 'loading' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ArrowRight className="size-4" aria-hidden />}
                    Subscribe
                  </button>
                </div>
                {error && (
                  <p id="newsletter-error" className="mt-2 pl-4 text-sm text-rose-dark">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Contact ---------- */

interface ContactErrors {
  name?: string
  phone?: string
  message?: string
}

export function Contact() {
  const notify = useToast()
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [errors, setErrors] = useState<ContactErrors>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const validate = (): ContactErrors => {
    const e: ContactErrors = {}
    if (form.name.trim().length < 2) e.name = 'Please enter your name.'
    if (!normalizeUzPhone(form.phone)) e.phone = 'Enter a valid number, e.g. +998 90 123 45 67.'
    if (form.message.trim().length < 5) e.message = 'Please write a short message.'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (sending) return
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    setSending(true)
    try {
      await postJSON('/api/lead', {
        type: 'contact',
        name: form.name.trim(),
        phone: normalizeUzPhone(form.phone),
        message: form.message.trim(),
      })
      setSent(true)
      setForm({ name: '', phone: '', message: '' })
      notify('Message sent — we’ll call you back shortly.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not send your message.', 'error')
    } finally {
      setSending(false)
    }
  }

  const info = [
    { icon: MapPin, label: 'Visit our studio', value: SITE.address, href: `https://maps.google.com/?q=${encodeURIComponent(SITE.mapQuery)}` },
    { icon: Phone, label: 'Call or message', value: SITE.phone, href: SITE.phoneHref },
    { icon: Mail, label: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
  ]

  return (
    <section id="contact" className="bg-white py-20 sm:py-28" aria-labelledby="contact-title">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title" className="heading mt-3">
            Let’s create something <em className="text-rose italic">beautiful</em>
          </h2>
          <p className="mt-4 max-w-md text-muted">Need a large plant, an office green-up or corporate gifting? Our plant team is happy to help.</p>

          <ul className="mt-8 space-y-3">
            {info.map(({ icon: Icon, label, value, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="flex items-center gap-4 rounded-2xl border border-line p-4 transition hover:border-rose/40 hover:bg-blush/30"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-rose-dark">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-xs tracking-wider text-muted uppercase">{label}</span>
                    <span className="block font-medium">{value}</span>
                  </span>
                </a>
              </li>
            ))}
            <li className="flex items-start gap-4 rounded-2xl border border-line p-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-rose-dark">
                <Clock className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block text-xs tracking-wider text-muted uppercase">Opening hours</span>
                {SITE.hours.map((h) => (
                  <span key={h.days} className="block font-medium">
                    {h.days}: {h.time}
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </Reveal>

        <Reveal delay={120} className="flex flex-col gap-5">
          <form onSubmit={submit} noValidate className="rounded-[2rem] bg-cream p-6 sm:p-8" aria-label="Contact form">
            <h3 className="font-display text-3xl">Send us a message</h3>
            {sent && (
              <p className="mt-4 rounded-2xl bg-sage-light px-4 py-3 text-sm text-sage-dark" role="status">
                Thank you! Our team will contact you within working hours.
              </p>
            )}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Your name" error={errors.name} id="c-name">
                <input
                  id="c-name"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={`field ${errors.name ? 'field-error' : ''}`}
                  maxLength={80}
                />
              </Field>
              <Field label="Phone number" error={errors.phone} id="c-phone">
                <input
                  id="c-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+998 90 123 45 67"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={`field ${errors.phone ? 'field-error' : ''}`}
                  maxLength={20}
                />
              </Field>
              <Field label="Message" error={errors.message} id="c-msg" className="sm:col-span-2">
                <textarea
                  id="c-msg"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className={`field resize-none ${errors.message ? 'field-error' : ''}`}
                  maxLength={1000}
                />
              </Field>
            </div>
            <button type="submit" disabled={sending} className="btn-rose mt-6 w-full sm:w-auto">
              {sending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
              {sending ? 'Sending…' : 'Send message'}
            </button>
          </form>
          <iframe
            title={`Map — ${SITE.address}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&z=15&output=embed`}
            className="h-56 w-full rounded-[2rem] border-0 grayscale-[35%]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </Reveal>
      </div>
    </section>
  )
}

export function Field({
  label,
  error,
  id,
  className = '',
  children,
}: {
  label: string
  error?: string
  id: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs text-rose-dark" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/* ---------- Footer ---------- */

export function Footer() {
  const { browseCategory } = useUI()
  const year = new Date().getFullYear()
  const socials = [
    { href: SITE.social.instagram, label: 'Instagram', icon: Instagram },
    { href: SITE.social.telegram, label: 'Telegram', icon: Send },
    { href: SITE.social.facebook, label: 'Facebook', icon: Facebook },
  ]
  return (
    <footer className="bg-ink text-cream/75">
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">
            Hand-potted indoor plants and same-day plant delivery across {SITE.city}.
          </p>
          <ul className="mt-6 flex gap-2">
            {socials.map(({ href, label, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-10 items-center justify-center rounded-full border border-cream/20 transition hover:border-rose hover:bg-rose hover:text-white"
                  aria-label={label}
                >
                  <Icon className="size-4" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer">
          <h3 className="font-display text-xl text-cream">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="transition hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="font-display text-xl text-cream">Collections</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <button type="button" onClick={() => browseCategory(c.slug)} className="transition hover:text-white">
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-xl text-cream">Visit us</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-rose" aria-hidden /> {SITE.address}
            </li>
            <li>
              <a href={SITE.phoneHref} className="flex gap-3 transition hover:text-white">
                <Phone className="mt-0.5 size-4 shrink-0 text-rose" aria-hidden /> {SITE.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="flex gap-3 transition hover:text-white">
                <Mail className="mt-0.5 size-4 shrink-0 text-rose" aria-hidden /> {SITE.email}
              </a>
            </li>
            {SITE.hours.map((h) => (
              <li key={h.days} className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-rose" aria-hidden /> {h.days}: {h.time}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.name} {SITE.tagline}. All rights reserved.
          </p>
          <p>Prices in Uzbek so'm (UZS) · Delivery across {SITE.city}</p>
        </div>
      </div>
    </footer>
  )
}
