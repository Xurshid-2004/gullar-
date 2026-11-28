import { useEffect, useRef, useState } from 'react'
import { Menu, Search, ShoppingBag, X, Phone } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useUI } from '../context/UIContext'
import { useOverlay } from './ui'
import { SITE } from '../data/site'

export const NAV = [
  { href: '#home', label: 'Home' },
  { href: '#shop', label: 'Shop' },
  { href: '#about', label: 'About Us' },
  { href: '#contact', label: 'Contact' },
]

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#home" className="group flex items-center gap-2.5" aria-label={`${SITE.name} — home`}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden>
        <circle cx="20" cy="20" r="19" className={light ? 'fill-white/10' : 'fill-blush'} />
        <g className="fill-rose transition-transform duration-700 group-hover:rotate-45" style={{ transformOrigin: '20px 17px' }}>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="20" cy="11" rx="4" ry="6.5" transform={`rotate(${r} 20 17)`} opacity=".85" />
          ))}
        </g>
        <circle cx="20" cy="17" r="2.6" className="fill-cream" />
        <path d="M20 23v10" className="stroke-sage-dark" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className={`block font-display text-2xl font-semibold tracking-wide ${light ? 'text-white' : 'text-ink'}`}>{SITE.name}</span>
        <span className={`block text-[10px] tracking-[0.3em] uppercase ${light ? 'text-white/70' : 'text-muted'}`}>{SITE.tagline}</span>
      </span>
    </a>
  )
}

export function Header() {
  const { count, open: openCart } = useCart()
  const { setSearchOpen } = useUI()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('#home')
  const [bump, setBump] = useState(false)
  const prevCount = useRef(count)
  const menuRef = useRef<HTMLDivElement>(null)
  useOverlay(menuOpen, () => setMenuOpen(false), menuRef)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the nav item of the section currently in view.
  useEffect(() => {
    const sections = NAV.map((n) => document.querySelector(n.href)).filter(Boolean) as Element[]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (count > prevCount.current) {
      setBump(true)
      const t = window.setTimeout(() => setBump(false), 450)
      prevCount.current = count
      return () => window.clearTimeout(t)
    }
    prevCount.current = count
  }, [count])

  const iconBtn = 'relative rounded-full p-2.5 text-ink transition hover:bg-blush hover:text-rose-dark'

  return (
    <>
      <div className="hidden bg-ink text-cream/85 sm:block">
        <div className="container-x flex h-9 items-center justify-end text-xs tracking-wide">
          <a href={SITE.phoneHref} className="flex items-center gap-1.5 transition hover:text-white">
            <Phone className="size-3.5" aria-hidden /> {SITE.phone}
          </a>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? 'border-b border-line/70 bg-cream/85 shadow-[0_6px_30px_-18px_rgba(76,52,40,0.25)] backdrop-blur-lg' : 'bg-cream'
        }`}
      >
        <div className={`container-x flex items-center justify-between transition-all duration-300 ${scrolled ? 'h-16' : 'h-20'}`}>
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className={`relative rounded-full px-4 py-2 text-sm tracking-wide transition hover:text-rose-dark ${
                      active === item.href ? 'text-rose-dark' : 'text-ink/80'
                    }`}
                    aria-current={active === item.href ? 'true' : undefined}
                  >
                    {item.label}
                    <span
                      className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-rose transition-transform duration-300 ${
                        active === item.href ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <button type="button" className={iconBtn} onClick={() => setSearchOpen(true)} aria-label="Search plants">
              <Search className="size-5" />
            </button>
            <button type="button" className={iconBtn} onClick={openCart} aria-label={`Open cart, ${count} items`}>
              <ShoppingBag className={`size-5 transition-transform ${bump ? 'scale-125' : ''}`} />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-rose px-1 text-[11px] leading-5 font-medium text-white tabular-nums">
                  {count}
                </span>
              )}
            </button>
            <a href="#shop" className="btn-primary ml-2 hidden !px-5 !py-2.5 md:inline-flex">
              Order now
            </a>
            <button type="button" className={`${iconBtn} lg:hidden`} onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="overlay-enter absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setMenuOpen(false)} aria-hidden />
          <div
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="drawer-enter absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col bg-cream p-6 shadow-lift"
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" onClick={() => setMenuOpen(false)} className={iconBtn} aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-10">
              <ul className="space-y-1">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-2xl px-4 py-3 font-display text-3xl text-ink transition hover:bg-blush hover:text-rose-dark"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-auto space-y-3 border-t border-line pt-6 text-sm text-muted">
              <a href={SITE.phoneHref} className="flex items-center gap-2 text-ink">
                <Phone className="size-4" aria-hidden /> {SITE.phone}
              </a>
              <p>{SITE.address}</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
