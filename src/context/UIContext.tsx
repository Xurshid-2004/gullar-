import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { CategorySlug } from '../data/catalog'

interface UIValue {
  category: CategorySlug | 'all'
  setCategory: (c: CategorySlug | 'all') => void
  /** Select a category and scroll the shop into view. */
  browseCategory: (c: CategorySlug | 'all') => void
  productId: string | null
  openProduct: (id: string) => void
  closeProduct: () => void
  searchOpen: boolean
  setSearchOpen: (v: boolean) => void
  checkoutOpen: boolean
  setCheckoutOpen: (v: boolean) => void
}

const UIContext = createContext<UIValue | null>(null)

export function UIProvider({ children }: { children: ReactNode }) {
  const [category, setCategory] = useState<CategorySlug | 'all'>('all')
  const [productId, setProductId] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const browseCategory = useCallback((c: CategorySlug | 'all') => {
    setCategory(c)
    requestAnimationFrame(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }))
  }, [])
  const openProduct = useCallback((id: string) => setProductId(id), [])
  const closeProduct = useCallback(() => setProductId(null), [])

  const value = useMemo(
    () => ({
      category,
      setCategory,
      browseCategory,
      productId,
      openProduct,
      closeProduct,
      searchOpen,
      setSearchOpen,
      checkoutOpen,
      setCheckoutOpen,
    }),
    [category, browseCategory, productId, openProduct, closeProduct, searchOpen, checkoutOpen],
  )
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

export function useUI(): UIValue {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used inside UIProvider')
  return ctx
}
