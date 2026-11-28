import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { productById, deliveryFeeFor, type Product } from '../data/catalog'
import { SITE } from '../data/site'

const STORAGE_KEY = 'gulzor.cart.v1'
export const MAX_QTY = 20

interface StoredLine {
  id: string
  qty: number
}

export interface CartLine {
  product: Product
  qty: number
  lineTotal: number
}

interface CartValue {
  lines: CartLine[]
  count: number
  subtotal: number
  delivery: number
  total: number
  isOpen: boolean
  open: () => void
  close: () => void
  add: (id: string, qty?: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
}

const CartContext = createContext<CartValue | null>(null)

function readStored(): StoredLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((l): l is StoredLine => typeof l?.id === 'string' && Number.isInteger(l?.qty))
      .filter((l) => productById.get(l.id)?.inStock)
      .map((l) => ({ id: l.id, qty: Math.min(Math.max(l.qty, 1), MAX_QTY) }))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<StoredLine[]>(readStored)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
    } catch {
      /* storage unavailable (private mode) — cart still works for this visit */
    }
  }, [stored])

  // Keep tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setStored(readStored())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const add = useCallback((id: string, qty = 1) => {
    if (!productById.get(id)?.inStock) return
    setStored((prev) => {
      const existing = prev.find((l) => l.id === id)
      if (existing) {
        return prev.map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY) } : l))
      }
      return [...prev, { id, qty: Math.min(qty, MAX_QTY) }]
    })
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    setStored((prev) =>
      qty < 1 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, MAX_QTY) } : l)),
    )
  }, [])

  const remove = useCallback((id: string) => setStored((prev) => prev.filter((l) => l.id !== id)), [])
  const clear = useCallback(() => setStored([]), [])
  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])

  const value = useMemo<CartValue>(() => {
    const lines = stored.flatMap((l) => {
      const product = productById.get(l.id)
      return product ? [{ product, qty: l.qty, lineTotal: product.price * l.qty }] : []
    })
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0)
    const delivery = deliveryFeeFor(subtotal, SITE.freeDeliveryFrom, SITE.deliveryFee)
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal,
      delivery,
      total: subtotal + delivery,
      isOpen,
      open,
      close,
      add,
      setQty,
      remove,
      clear,
    }
  }, [stored, isOpen, open, close, add, setQty, remove, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
