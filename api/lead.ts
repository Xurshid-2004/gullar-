import { NotConfiguredError, escapeHtml, json, normalizeUzPhone, rateLimited, readJson, sendTelegram, str } from './_shared.js'

/** Newsletter sign-ups and contact-form messages, delivered to the shop's Telegram chat. */
export async function POST(req: Request): Promise<Response> {
  if (rateLimited(req, 'lead', 6, 10 * 60_000)) {
    return json({ error: 'Too many requests. Please try again later.' }, 429)
  }
  const body = await readJson(req, 4_000)
  if (!body) return json({ error: 'Invalid request.' }, 400)

  // Honeypot: real visitors never fill the hidden "website" field. Pretend success for bots.
  if (typeof body.website === 'string' && body.website.length > 0) return json({ ok: true })

  let text: string
  if (body.type === 'newsletter') {
    const email = str(body.email, 5, 254)
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'Please enter a valid email address.' }, 422)
    text = `💌 <b>New newsletter subscriber</b>\n${escapeHtml(email)}`
  } else if (body.type === 'contact') {
    const name = str(body.name, 2, 80)
    const phone = normalizeUzPhone(body.phone)
    const message = str(body.message, 5, 1000)
    if (!name || !phone || !message) return json({ error: 'Please fill in your name, phone and message.' }, 422)
    text = `✉️ <b>New contact request</b>\n👤 ${escapeHtml(name)}\n📞 ${phone}\n\n${escapeHtml(message)}`
  } else {
    return json({ error: 'Invalid request.' }, 400)
  }

  try {
    await sendTelegram(text)
  } catch (err) {
    console.error('lead delivery failed', err)
    return json(
      { error: err instanceof NotConfiguredError ? 'This form is temporarily unavailable. Please call us.' : 'Could not send. Please try again.' },
      err instanceof NotConfiguredError ? 503 : 502,
    )
  }
  return json({ ok: true })
}
