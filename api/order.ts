import { productById, deliveryFeeFor } from '../src/data/catalog.js'
import { SITE } from '../src/data/site.js'
import {
  NotConfiguredError,
  escapeHtml,
  formatUzs,
  json,
  normalizeUzPhone,
  rateLimited,
  readJson,
  sendTelegram,
  str,
  tashkentDate,
} from './_shared.js'

const MAX_LINES = 20
const MAX_QTY = 20
const TIME_SLOTS = new Set(['09:00 – 12:00', '12:00 – 15:00', '15:00 – 18:00', '18:00 – 21:00'])

// Best-effort duplicate protection: the same idempotency key returns the same order.
const recentOrders = new Map<string, { orderNumber: string; total: number; at: number }>()

function makeOrderNumber(): string {
  const date = tashkentDate().replace(/-/g, '').slice(2)
  const rand = crypto.getRandomValues(new Uint32Array(1))[0] % 100_000
  return `GZ-${date}-${rand.toString().padStart(5, '0')}`
}

export async function POST(req: Request): Promise<Response> {
  if (rateLimited(req, 'order', 5, 10 * 60_000)) {
    return json({ error: 'Too many orders from this connection. Please call us to complete your order.' }, 429)
  }

  const body = await readJson(req)
  if (!body) return json({ error: 'Invalid request.' }, 400)

  const idempotencyKey = str(body.idempotencyKey, 8, 64)
  if (idempotencyKey) {
    const prev = recentOrders.get(idempotencyKey)
    if (prev && Date.now() - prev.at < 30 * 60_000) return json({ orderNumber: prev.orderNumber, total: prev.total })
  }

  /* ---- Validate customer ---- */
  const c = (body.customer ?? {}) as Record<string, unknown>
  const name = str(c.name, 2, 80)
  const phone = normalizeUzPhone(c.phone)
  const address = str(c.address, 8, 250)
  const date = typeof c.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.date) ? c.date : null
  const time = typeof c.time === 'string' && TIME_SLOTS.has(c.time) ? c.time : null
  const message = c.message === undefined || c.message === '' ? '' : str(c.message, 0, 500)

  if (!name) return json({ error: 'Please enter your full name.' }, 422)
  if (!phone) return json({ error: 'Please enter a valid Uzbek phone number.' }, 422)
  if (!address) return json({ error: 'Please enter the full delivery address.' }, 422)
  if (!date || date < tashkentDate() || date > tashkentDate(60)) return json({ error: 'Please choose a valid delivery date.' }, 422)
  if (!time) return json({ error: 'Please choose a delivery time window.' }, 422)
  if (message === null) return json({ error: 'Card message is too long.' }, 422)

  /* ---- Validate items & recalculate prices on the server ---- */
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_LINES) {
    return json({ error: 'Your cart is empty or invalid.' }, 422)
  }
  const merged = new Map<string, number>()
  for (const raw of body.items as unknown[]) {
    const item = raw as { id?: unknown; qty?: unknown }
    const product = typeof item?.id === 'string' ? productById.get(item.id) : undefined
    const qty = Number(item?.qty)
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      return json({ error: 'Your cart contains an invalid item. Please refresh the page.' }, 422)
    }
    if (!product.inStock) return json({ error: `${product.name} is sold out. Please remove it from your cart.` }, 409)
    merged.set(product.id, Math.min((merged.get(product.id) ?? 0) + qty, MAX_QTY))
  }

  const lines = [...merged].map(([id, qty]) => {
    const p = productById.get(id)!
    return { name: p.name, qty, unit: p.price, subtotal: p.price * qty }
  })
  const subtotal = lines.reduce((s, l) => s + l.subtotal, 0)
  const delivery = deliveryFeeFor(subtotal, SITE.freeDeliveryFrom, SITE.deliveryFee)
  const total = subtotal + delivery
  const orderNumber = makeOrderNumber()

  const text = [
    `🌸 <b>New order ${orderNumber}</b>`,
    '',
    `👤 ${escapeHtml(name)}`,
    `📞 ${phone}`,
    `📍 ${escapeHtml(address)}`,
    `🗓 ${date}, ${time}`,
    message ? `💌 <i>${escapeHtml(message)}</i>` : '',
    '',
    ...lines.map((l) => `• ${escapeHtml(l.name)} × ${l.qty} — ${formatUzs(l.subtotal)}`),
    '',
    `Subtotal: ${formatUzs(subtotal)}`,
    `Delivery: ${delivery === 0 ? 'free' : formatUzs(delivery)}`,
    `<b>Total: ${formatUzs(total)}</b>`,
    `Status: pending`,
  ]
    .filter((l, i, arr) => !(l === '' && arr[i - 1] === ''))
    .join('\n')

  try {
    await sendTelegram(text)
  } catch (err) {
    console.error('order delivery failed', err)
    const notConfigured = err instanceof NotConfiguredError
    return json(
      {
        error: notConfigured
          ? 'Online ordering is temporarily unavailable. Please call or message us on Telegram.'
          : 'We could not submit your order. Please try again in a moment or call us.',
      },
      notConfigured ? 503 : 502,
    )
  }

  if (idempotencyKey) {
    recentOrders.set(idempotencyKey, { orderNumber, total, at: Date.now() })
    if (recentOrders.size > 1000) recentOrders.delete(recentOrders.keys().next().value!)
  }
  return json({ orderNumber, total }, 201)
}
