import { Eye, ShoppingBag } from 'lucide-react'
import { categoryBySlug, type Product } from '../data/catalog'
import { formatPrice } from '../lib/format'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useUI } from '../context/UIContext'
import { Img } from './ui'

export function ProductCard({ product, isNew = false }: { product: Product; isNew?: boolean }) {
  const { add } = useCart()
  const notify = useToast()
  const { openProduct } = useUI()
  const category = categoryBySlug.get(product.category)

  const handleAdd = () => {
    add(product.id)
    notify(`${product.name} added to your cart`)
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line/70 bg-white transition duration-500 hover:-translate-y-1 hover:border-rose/25 hover:shadow-lift">
      <div className="relative">
        <button
          type="button"
          onClick={() => openProduct(product.id)}
          className="block w-full"
          aria-label={`View details of ${product.name}`}
        >
          <Img
            id={product.image}
            alt={product.name}
            ratio={4 / 5}
            sizes="(min-width:1280px) 300px, (min-width:640px) 45vw, 92vw"
            className="aspect-[5/4] sm:aspect-[4/5] [&_img]:transition-transform [&_img]:duration-[1.2s] group-hover:[&_img]:scale-105"
          />
        </button>
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.bestSeller && (
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium tracking-wide text-rose-dark backdrop-blur">
              Best seller
            </span>
          )}
          {isNew && (
            <span className="rounded-full bg-sage-dark/90 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur">New</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => openProduct(product.id)}
          className="absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full bg-white/90 text-ink opacity-100 shadow-sm backdrop-blur transition hover:bg-ink hover:text-white sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye className="size-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="tracking-[0.18em] text-sage-dark uppercase">{category?.name}</span>
          <span className={`flex items-center gap-1.5 ${product.inStock ? 'text-sage-dark' : 'text-rose'}`}>
            <span className={`size-1.5 rounded-full ${product.inStock ? 'bg-sage' : 'bg-rose'}`} aria-hidden />
            {product.inStock ? 'In stock' : 'Sold out'}
          </span>
        </div>
        <h3 className="mt-2 font-display text-2xl leading-tight text-ink">
          <button type="button" onClick={() => openProduct(product.id)} className="text-left transition hover:text-rose-dark">
            {product.name}
          </button>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{product.short}</p>
        <p className="mt-4 text-lg font-medium text-ink tabular-nums">{formatPrice(product.price)}</p>
        <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-5">
          <button type="button" onClick={handleAdd} disabled={!product.inStock} className="btn-primary !px-4 !py-2.5">
            <ShoppingBag className="size-4" aria-hidden />
            Add to Cart
          </button>
          <button type="button" onClick={() => openProduct(product.id)} className="btn-outline !px-4 !py-2.5">
            Details
          </button>
        </div>
      </div>
    </article>
  )
}
