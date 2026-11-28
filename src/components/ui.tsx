import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { photo } from '../data/catalog'
import { MAX_QTY } from '../context/CartContext'

/* ---------- Scroll progress bar ---------- */

export function ScrollProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      setProgress(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return (
    <div className="fixed inset-x-0 top-0 z-[55] h-[3px]" aria-hidden>
      <div
        className="h-full origin-left bg-gradient-to-r from-rose via-rose-dark to-sage-dark transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

/* ---------- Reveal on scroll ---------- */

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      el.classList.add('is-visible')
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible')
          io.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useReveal<HTMLDivElement>()
  return (
    <div ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  )
}

/* ---------- Responsive Unsplash image with soft loading state ---------- */

interface ImgProps {
  id: string
  alt: string
  /** Aspect ratio as width / height, e.g. 4/5 */
  ratio?: number
  sizes?: string
  className?: string
  priority?: boolean
}

const WIDTHS = [320, 480, 640, 800, 1080, 1400]

export function Img({ id, alt, ratio = 1, sizes = '100vw', className = '', priority = false }: ImgProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const h = (w: number) => Math.round(w / ratio)
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      {!failed ? (
        <img
          src={photo(id, 800, h(800))}
          srcSet={WIDTHS.map((w) => `${photo(id, w, h(w))} ${w}w`).join(', ')}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-[opacity,transform] duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xs text-muted">Image unavailable</div>
      )}
    </div>
  )
}

/* ---------- Scroll lock for overlays ---------- */

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    const { overflow, paddingRight } = document.body.style
    const gap = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (gap > 0) document.body.style.paddingRight = `${gap}px`
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [active])
}

/** Esc to close + restore focus to the element that opened the overlay. */
export function useOverlay(open: boolean, onClose: () => void, panelRef: React.RefObject<HTMLElement | null>) {
  useScrollLock(open)
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    const focusable = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])') ?? [],
      )
    ;(focusable()[0] ?? panel)?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const items = focusable()
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus?.({ preventScroll: true })
    }
  }, [open, onClose, panelRef])
}

/* ---------- Modal ---------- */

export function Modal({
  open,
  onClose,
  label,
  children,
  wide = false,
}: {
  open: boolean
  onClose: () => void
  label: string
  children: ReactNode
  wide?: boolean
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  useOverlay(open, onClose, panelRef)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <div className="overlay-enter absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`modal-enter relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-cream shadow-lift outline-none sm:rounded-3xl ${
          wide ? 'sm:max-w-4xl' : 'sm:max-w-xl'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 rounded-full bg-white/90 p-2 text-ink shadow-sm transition hover:bg-white hover:text-rose"
          aria-label="Close"
        >
          <X className="size-5" />
        </button>
        {children}
      </div>
    </div>
  )
}

/* ---------- Quantity stepper ---------- */

export function QtyStepper({
  value,
  onChange,
  min = 1,
  size = 'md',
  label = 'Quantity',
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  size?: 'sm' | 'md'
  label?: string
}) {
  const btn = size === 'sm' ? 'size-8' : 'size-11'
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white" role="group" aria-label={label}>
      <button
        type="button"
        className={`${btn} flex items-center justify-center rounded-full text-ink transition hover:bg-sand disabled:opacity-40`}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" />
      </button>
      <span className={`min-w-8 text-center font-medium tabular-nums ${size === 'sm' ? 'text-sm' : ''}`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`${btn} flex items-center justify-center rounded-full text-ink transition hover:bg-sand disabled:opacity-40`}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}

/* ---------- Section header ---------- */

export function SectionHeader({
  eyebrow,
  title,
  text,
  align = 'center',
  children,
}: {
  eyebrow: string
  title: ReactNode
  text?: string
  align?: 'center' | 'left'
  children?: ReactNode
}) {
  return (
    <Reveal
      className={`mb-10 flex flex-col gap-4 sm:mb-14 ${
        align === 'center' ? 'items-center text-center' : 'items-start sm:flex-row sm:items-end sm:justify-between'
      }`}
    >
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-xl'}>
        <p className={`eyebrow flex items-center gap-2.5 ${align === 'center' ? 'justify-center' : ''}`}>
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-rose sm:w-8" aria-hidden />
          {eyebrow}
          {align === 'center' && <span className="h-px w-6 bg-gradient-to-l from-transparent to-rose sm:w-8" aria-hidden />}
        </p>
        <h2 className="heading mt-3">{title}</h2>
        {text && <p className="mt-4 leading-relaxed text-muted">{text}</p>}
      </div>
      {children}
    </Reveal>
  )
}
