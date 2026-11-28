import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X, Flower2 } from 'lucide-react'
import { CATEGORIES, PRODUCTS, type CategorySlug } from '../data/catalog'
import { useUI } from '../context/UIContext'
import { formatPrice } from '../lib/format'
import { ProductCard } from './ProductCard'
import { Reveal, SectionHeader } from './ui'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'newest'

const PRICE_RANGES = [
  { id: 'all', label: 'Any price', min: 0, max: Infinity },
  { id: 'u250', label: `Under ${formatPrice(250_000)}`, min: 0, max: 249_999 },
  { id: '250-400', label: '250 000 – 400 000', min: 250_000, max: 400_000 },
  { id: 'o400', label: `Over ${formatPrice(400_000)}`, min: 400_001, max: Infinity },
] as const

const PAGE_SIZE = 8
const NEWEST = [...PRODUCTS].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
export const NEW_IDS = new Set(NEWEST.slice(0, 3).map((p) => p.id))

export function Shop() {
  const { category, setCategory } = useUI()
  const [query, setQuery] = useState('')
  const [price, setPrice] = useState<(typeof PRICE_RANGES)[number]['id']>('all')
  const [sort, setSort] = useState<Sort>('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [visible, setVisible] = useState(PAGE_SIZE)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const range = PRICE_RANGES.find((r) => r.id === price)!
    const list = PRODUCTS.filter(
      (p) =>
        (category === 'all' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.short.toLowerCase().includes(q)) &&
        p.price >= range.min &&
        p.price <= range.max &&
        (!inStockOnly || p.inStock),
    )
    switch (sort) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price)
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price)
      case 'newest':
        return [...list].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
      default:
        return list
    }
  }, [category, query, price, sort, inStockOnly])

  const hasFilters = category !== 'all' || query !== '' || price !== 'all' || inStockOnly
  const reset = () => {
    setCategory('all')
    setQuery('')
    setPrice('all')
    setInStockOnly(false)
    setVisible(PAGE_SIZE)
  }

  const chip = (activeChip: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm transition ${
      activeChip ? 'border-ink bg-ink text-cream' : 'border-line bg-white text-ink hover:border-ink/40'
    }`

  return (
    <section id="shop" className="bg-gradient-to-b from-cream via-white to-cream py-20 sm:py-28">
      <div className="container-x">
        <SectionHeader
          eyebrow="Featured plants"
          title={
            <>
              Our favourite <em className="text-rose italic">houseplants</em>
            </>
          }
          text="Every plant is potted, nurtured and quality-checked in our studio before it reaches your door."
        />

        {/* Toolbar */}
        <Reveal className="mb-8 space-y-4">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0" role="tablist" aria-label="Filter by category">
            <button type="button" role="tab" aria-selected={category === 'all'} className={chip(category === 'all')} onClick={() => setCategory('all')}>
              All plants
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.slug}
                type="button"
                role="tab"
                aria-selected={category === c.slug}
                className={chip(category === c.slug)}
                onClick={() => {
                  setCategory(c.slug as CategorySlug)
                  setVisible(PAGE_SIZE)
                }}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="grid gap-3 rounded-3xl border border-line bg-white/80 p-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search by plant name</span>
              <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setVisible(PAGE_SIZE)
                }}
                placeholder="Search monstera, cactus, bonsai…"
                className="field !rounded-full !pl-11"
                maxLength={60}
              />
            </label>
            <label className="block">
              <span className="sr-only">Filter by price range</span>
              <select value={price} onChange={(e) => setPrice(e.target.value as typeof price)} className="field !rounded-full">
                {PRICE_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="sr-only">Sort products</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !rounded-full">
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="newest">Newest first</option>
              </select>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-full px-4 py-2.5 text-sm text-ink select-none hover:bg-sand/60">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="size-4 accent-[var(--color-rose)]"
              />
              In stock only
            </label>
          </div>

          <div className="flex items-center justify-between text-sm text-muted">
            <p aria-live="polite">
              <SlidersHorizontal className="mr-2 inline size-4" aria-hidden />
              Showing {Math.min(visible, results.length)} of {results.length} {results.length === 1 ? 'plant' : 'plants'}
            </p>
            {hasFilters && (
              <button type="button" onClick={reset} className="flex items-center gap-1 text-ink underline-offset-4 hover:text-rose-dark hover:underline">
                <X className="size-4" aria-hidden /> Clear filters
              </button>
            )}
          </div>
        </Reveal>

        {results.length === 0 ? (
          <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-line bg-white/60 px-6 py-20 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-blush text-rose">
              <Flower2 className="size-7" aria-hidden />
            </span>
            <h3 className="mt-5 font-display text-3xl">No plants found</h3>
            <p className="mt-2 max-w-sm text-muted">Try another search or filter — or ask us to source a special plant for you.</p>
            <button type="button" onClick={reset} className="btn-primary mt-6">
              Show all plants
            </button>
          </div>
        ) : (
          <>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.slice(0, visible).map((p, i) => (
                <li key={p.id}>
                  <Reveal delay={(i % 4) * 70} className="h-full">
                    <ProductCard product={p} isNew={NEW_IDS.has(p.id)} />
                  </Reveal>
                </li>
              ))}
            </ul>
            {visible < results.length && (
              <div className="mt-12 flex justify-center">
                <button type="button" className="btn-outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                  Load more
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
