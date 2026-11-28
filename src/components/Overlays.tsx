import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, CheckCircle2, Flower2, Loader2, Phone, Search, Send, ShoppingBag, Trash2, Truck, X } from 'lucide-react'
import { PRODUCTS, categoryBySlug, productById, photo } from '../data/catalog'
import { SITE } from '../data/site'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useUI } from '../context/UIContext'
import { formatPrice, normalizeUzPhone, tashkentToday } from '../lib/format'
import { postJSON } from '../lib/api'
import { Field } from './Footer'
import { Img, Modal, QtyStepper, useOverlay } from './ui'

/* ---------- Product details ---------- */

export function ProductModal() {
  const { productId, closeProduct, openProduct } = useUI()
  const { add, open: openCart } = useCart()
  const notify = useToast()
  const [qty, setQty] = useState(1)
  const product = productId ? productById.get(productId) : undefined

  useEffect(() => setQty(1), [productId])

  const related = useMemo(() => {
    if (!product) return []
    const same = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category)
    const others = PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category)
    return [...same, ...others].slice(0, 3)
  }, [product])

  if (!product) return null
  const category = categoryBySlug.get(product.category)

  const addToCart = () => {
    add(product.id, qty)
    notify(`${qty} × ${product.name} added to your cart`)
    closeProduct()
    openCart()
  }

  return (
    <Modal open label={product.name} onClose={closeProduct} wide>
      <div className="grid md:grid-cols-2">
        <Img
          id={product.image}
          alt={product.name}
          ratio={4 / 5}
          sizes="(min-width:768px) 448px, 100vw"
          priority
          className="aspect-[4/5] md:aspect-auto md:h-full md:min-h-[34rem] md:rounded-l-3xl"
        />
        <div className="flex flex-col p-6 sm:p-8">
          <p className="eyebrow">{category?.name}</p>
          <h2 className="mt-2 pr-10 font-display text-4xl leading-tight">{product.name}</h2>
          <p className="mt-3 text-2xl font-medium tabular-nums">{formatPrice(product.price)}</p>
          <p className={`mt-3 flex items-center gap-2 text-sm ${product.inStock ? 'text-sage-dark' : 'text-rose'}`}>
            <span className={`size-2 rounded-full ${product.inStock ? 'bg-sage' : 'bg-rose'}`} aria-hidden />
            {product.inStock ? 'In stock — ready for same-day delivery' : 'Currently sold out'}
          </p>
          <p className="mt-5 leading-relaxed text-muted">{product.description}</p>
          <ul className="mt-5 space-y-2 text-sm">
            {product.details.map((d) => (
              <li key={d} className="flex items-center gap-2">
                <Check className="size-4 text-sage-dark" aria-hidden /> {d}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QtyStepper value={qty} onChange={setQty} />
            <button type="button" onClick={addToCart} disabled={!product.inStock} className="btn-primary flex-1 !py-3.5">
              <ShoppingBag className="size-4" aria-hidden /> Add to Cart · {formatPrice(product.price * qty)}
            </button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-muted">
            <Truck className="size-4" aria-hidden /> Free delivery in {SITE.city} on orders over {formatPrice(SITE.freeDeliveryFrom)}
          </p>

          {related.length > 0 && (
            <div className="mt-8 border-t border-line pt-6">
              <h3 className="font-display text-xl">You may also like</h3>
              <ul className="mt-4 grid grid-cols-3 gap-3">
                {related.map((r) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => openProduct(r.id)} className="group block w-full text-left">
                      <Img id={r.image} alt={r.name} ratio={1} sizes="120px" className="aspect-square rounded-2xl [&_img]:transition-transform group-hover:[&_img]:scale-105" />
                      <span className="mt-2 block truncate text-xs font-medium group-hover:text-rose-dark">{r.name}</span>
                      <span className="block text-xs text-muted">{formatPrice(r.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

/* ---------- Cart drawer ---------- */

export function CartDrawer() {
  const cart = useCart()
  const { setCheckoutOpen } = useUI()
  const panelRef = useRef<HTMLDivElement>(null)
  useOverlay(cart.isOpen, cart.close, panelRef)
  if (!cart.isOpen) return null

  const remaining = SITE.freeDeliveryFrom - cart.subtotal
  const progress = Math.min(100, (cart.subtotal / SITE.freeDeliveryFrom) * 100)

  return (
    <div className="fixed inset-0 z-[65]">
      <div className="overlay-enter absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={cart.close} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        tabIndex={-1}
        className="drawer-enter absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream shadow-lift outline-none"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-3xl">
            Your cart <span className="text-lg text-muted">({cart.count})</span>
          </h2>
          <button type="button" onClick={cart.close} className="rounded-full p-2 transition hover:bg-blush" aria-label="Close cart">
            <X className="size-5" />
          </button>
        </div>

        {cart.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-blush text-rose">
              <ShoppingBag className="size-8" aria-hidden />
            </span>
            <h3 className="mt-6 font-display text-3xl">Your cart is empty</h3>
            <p className="mt-2 text-muted">Discover potted plants made to brighten any room.</p>
            <a href="#shop" onClick={cart.close} className="btn-primary mt-8">
              Continue shopping
            </a>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-6 py-4 text-sm">
              {remaining > 0 ? (
                <p>
                  Add <strong className="font-medium">{formatPrice(remaining)}</strong> more for free delivery
                </p>
              ) : (
                <p className="flex items-center gap-2 text-sage-dark">
                  <Truck className="size-4" aria-hidden /> You’ve unlocked free delivery!
                </p>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand" aria-hidden>
                <div className="h-full rounded-full bg-sage transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {cart.lines.map(({ product, qty, lineTotal }) => (
                <li key={product.id} className="flex gap-4 py-5">
                  <Img id={product.image} alt={product.name} ratio={4 / 5} sizes="96px" className="aspect-[4/5] w-20 shrink-0 rounded-2xl" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-xl leading-tight">{product.name}</h3>
                        <p className="text-sm text-muted tabular-nums">{formatPrice(product.price)} each</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => cart.remove(product.id)}
                        className="rounded-full p-1.5 text-muted transition hover:bg-blush hover:text-rose-dark"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <QtyStepper size="sm" value={qty} onChange={(v) => cart.setQty(product.id, v)} label={`Quantity of ${product.name}`} />
                      <span className="font-medium tabular-nums">{formatPrice(lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-line bg-white px-6 py-5">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="tabular-nums">{formatPrice(cart.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd className="tabular-nums">{cart.delivery === 0 ? 'Free' : formatPrice(cart.delivery)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-base font-medium">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatPrice(cart.total)}</dd>
                </div>
              </dl>
              <button
                type="button"
                className="btn-rose mt-5 w-full !py-3.5"
                onClick={() => {
                  cart.close()
                  setCheckoutOpen(true)
                }}
              >
                Proceed to checkout <ArrowRight className="size-4" aria-hidden />
              </button>
              <button type="button" onClick={cart.close} className="mt-3 w-full text-center text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
                Continue shopping
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- Checkout ---------- */

const TIME_SLOTS = ['09:00 – 12:00', '12:00 – 15:00', '15:00 – 18:00', '18:00 – 21:00']

interface CheckoutForm {
  name: string
  phone: string
  address: string
  date: string
  time: string
  message: string
}
type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>

interface OrderResponse {
  orderNumber: string
  total: number
}

export function CheckoutModal() {
  const { checkoutOpen, setCheckoutOpen } = useUI()
  const cart = useCart()
  const notify = useToast()
  const [form, setForm] = useState<CheckoutForm>({ name: '', phone: '', address: '', date: tashkentToday(), time: TIME_SLOTS[1], message: '' })
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [placed, setPlaced] = useState<(OrderResponse & { name: string }) | null>(null)
  // One idempotency key per checkout attempt prevents duplicate orders on retries / double clicks.
  const idemKey = useRef<string>(crypto.randomUUID())

  const close = () => {
    if (submitting) return
    setCheckoutOpen(false)
    if (placed) {
      setPlaced(null)
      idemKey.current = crypto.randomUUID()
    }
    setServerError('')
  }

  const set = <K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const validate = (): CheckoutErrors => {
    const e: CheckoutErrors = {}
    if (form.name.trim().length < 2) e.name = 'Please enter your full name.'
    if (!normalizeUzPhone(form.phone)) e.phone = 'Enter a valid Uzbek number, e.g. +998 90 123 45 67.'
    if (form.address.trim().length < 8) e.address = 'Please enter the full delivery address.'
    if (!form.date || form.date < tashkentToday() || form.date > tashkentToday(60)) e.date = 'Choose a date within the next 60 days.'
    if (form.message.length > 500) e.message = 'Card message must be under 500 characters.'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (submitting) return
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0]
      document.getElementById(`co-${first}`)?.focus()
      return
    }
    setSubmitting(true)
    setServerError('')
    try {
      const res = await postJSON<OrderResponse>('/api/order', {
        idempotencyKey: idemKey.current,
        customer: {
          name: form.name.trim(),
          phone: normalizeUzPhone(form.phone),
          address: form.address.trim(),
          date: form.date,
          time: form.time,
          message: form.message.trim(),
        },
        items: cart.lines.map((l) => ({ id: l.product.id, qty: l.qty })),
      })
      setPlaced({ ...res, name: form.name.trim().split(' ')[0] })
      cart.clear()
      setForm((f) => ({ ...f, message: '' }))
      notify('Order placed successfully!')
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not place your order.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!checkoutOpen) return null

  if (placed) {
    return (
      <Modal open label="Order confirmed" onClose={close}>
        <div className="px-6 py-12 text-center sm:px-10">
          <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-sage-light text-sage-dark">
            <CheckCircle2 className="size-10" aria-hidden />
          </span>
          <h2 className="mt-6 font-display text-4xl">Thank you, {placed.name}!</h2>
          <p className="mt-3 text-muted">Your order has been received. Our team will call you shortly to confirm the details.</p>
          <dl className="mx-auto mt-8 grid max-w-sm grid-cols-2 gap-3 text-left">
            <div className="rounded-2xl bg-white p-4">
              <dt className="text-xs tracking-wider text-muted uppercase">Order number</dt>
              <dd className="mt-1 font-medium">{placed.orderNumber}</dd>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <dt className="text-xs tracking-wider text-muted uppercase">Total</dt>
              <dd className="mt-1 font-medium tabular-nums">{formatPrice(placed.total)}</dd>
            </div>
          </dl>
          <p className="mt-6 text-sm text-muted">Status: Pending confirmation · Payment on delivery (cash or card)</p>
          <button type="button" onClick={close} className="btn-primary mt-8">
            Continue shopping
          </button>
        </div>
      </Modal>
    )
  }

  if (cart.lines.length === 0) {
    return (
      <Modal open label="Checkout" onClose={close}>
        <div className="px-6 py-14 text-center">
          <Flower2 className="mx-auto size-10 text-rose" aria-hidden />
          <h2 className="mt-4 font-display text-3xl">Your cart is empty</h2>
          <a href="#shop" onClick={close} className="btn-primary mt-6">
            Browse plants
          </a>
        </div>
      </Modal>
    )
  }

  return (
    <Modal open label="Checkout" onClose={close} wide>
      <form onSubmit={submit} noValidate className="grid md:grid-cols-[1.25fr_1fr]">
        <div className="p-6 sm:p-8">
          <p className="eyebrow">Checkout</p>
          <h2 className="mt-2 font-display text-4xl">Delivery details</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" id="co-name" error={errors.name}>
              <input id="co-name" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} className={`field ${errors.name ? 'field-error' : ''}`} maxLength={80} />
            </Field>
            <Field label="Phone number" id="co-phone" error={errors.phone}>
              <input
                id="co-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+998 90 123 45 67"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                className={`field ${errors.phone ? 'field-error' : ''}`}
                maxLength={20}
              />
            </Field>
            <Field label="Delivery address" id="co-address" error={errors.address} className="sm:col-span-2">
              <input
                id="co-address"
                autoComplete="street-address"
                placeholder="District, street, house, apartment"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                className={`field ${errors.address ? 'field-error' : ''}`}
                maxLength={250}
              />
            </Field>
            <Field label="Delivery date" id="co-date" error={errors.date}>
              <input
                id="co-date"
                type="date"
                min={tashkentToday()}
                max={tashkentToday(60)}
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
                className={`field ${errors.date ? 'field-error' : ''}`}
              />
            </Field>
            <Field label="Time window" id="co-time">
              <select id="co-time" value={form.time} onChange={(e) => set('time', e.target.value)} className="field">
                {TIME_SLOTS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Card message (optional)" id="co-message" error={errors.message} className="sm:col-span-2">
              <textarea
                id="co-message"
                rows={3}
                placeholder="Happy birthday! With love…"
                value={form.message}
                onChange={(e) => set('message', e.target.value)}
                className={`field resize-none ${errors.message ? 'field-error' : ''}`}
                maxLength={500}
              />
            </Field>
          </div>
        </div>

        <aside className="flex flex-col border-t border-line bg-white p-6 sm:p-8 md:rounded-r-3xl md:border-t-0 md:border-l">
          <h3 className="font-display text-2xl">Order summary</h3>
          <ul className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
            {cart.lines.map(({ product, qty, lineTotal }) => (
              <li key={product.id} className="flex items-center gap-3 text-sm">
                <img src={photo(product.image, 112, 140)} alt="" className="h-14 w-11 shrink-0 rounded-xl object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{product.name}</span>
                  <span className="text-muted">
                    {qty} × {formatPrice(product.price)}
                  </span>
                </span>
                <span className="tabular-nums">{formatPrice(lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(cart.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="tabular-nums">{cart.delivery === 0 ? 'Free' : formatPrice(cart.delivery)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-medium">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatPrice(cart.total)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted">Payment on delivery — cash, Click, Payme or card.</p>

          {serverError && (
            <div className="mt-4 rounded-2xl border border-rose/30 bg-blush/40 p-4 text-sm" role="alert">
              <p className="text-rose-dark">{serverError}</p>
              <p className="mt-2 text-muted">You can also order directly:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a href={SITE.phoneHref} className="btn-outline !px-4 !py-2 text-xs">
                  <Phone className="size-3.5" aria-hidden /> Call
                </a>
                <a href={SITE.social.telegram} target="_blank" rel="noopener noreferrer" className="btn-outline !px-4 !py-2 text-xs">
                  <Send className="size-3.5" aria-hidden /> Telegram
                </a>
              </div>
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-rose mt-auto w-full !py-3.5 max-md:mt-6">
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden /> Placing order…
              </>
            ) : (
              <>Place order · {formatPrice(cart.total)}</>
            )}
          </button>
        </aside>
      </form>
    </Modal>
  )
}

/* ---------- Search ---------- */

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, openProduct } = useUI()
  const [q, setQ] = useState('')
  const close = () => {
    setSearchOpen(false)
    setQ('')
  }
  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return PRODUCTS.filter((p) => p.bestSeller).slice(0, 4)
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.short.toLowerCase().includes(term) ||
        categoryBySlug.get(p.category)?.name.toLowerCase().includes(term),
    )
  }, [q])

  return (
    <Modal open={searchOpen} label="Search plants" onClose={close}>
      <div className="p-6 sm:p-8">
        <label className="relative block pr-10">
          <span className="sr-only">Search plants</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search for monstera, cactus, bonsai…"
            className="field !rounded-full !py-4 !pl-12 !text-base"
            maxLength={60}
          />
        </label>
        <p className="mt-6 mb-3 text-xs tracking-wider text-muted uppercase">{q.trim() ? `${results.length} results` : 'Popular right now'}</p>
        {results.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-muted">No plants match “{q}”. Try “cactus” or “monstera”.</p>
        ) : (
          <ul className="space-y-2">
            {results.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    close()
                    openProduct(p.id)
                  }}
                  className="flex w-full items-center gap-4 rounded-2xl p-2 text-left transition hover:bg-white"
                >
                  <img src={photo(p.image, 112, 112)} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-xl">{p.name}</span>
                    <span className="text-sm text-muted">{categoryBySlug.get(p.category)?.name}</span>
                  </span>
                  <span className="text-sm font-medium tabular-nums">{formatPrice(p.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
