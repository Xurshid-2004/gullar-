import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Award, Flower2, HeartHandshake, Quote, Sparkles, Star, Truck } from 'lucide-react'
import { Instagram } from './icons'
import { PRODUCTS } from '../data/catalog'
import { SITE } from '../data/site'
import { ProductCard } from './ProductCard'
import { NEW_IDS } from './Shop'
import { Img, Reveal, SectionHeader } from './ui'

/* ---------- Best Sellers / New Arrivals ---------- */

export function Collections() {
  const [tab, setTab] = useState<'best' | 'new'>('best')
  const scroller = useRef<HTMLUListElement>(null)
  const items =
    tab === 'best'
      ? PRODUCTS.filter((p) => p.bestSeller)
      : [...PRODUCTS].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 4)

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  const tabBtn = (id: 'best' | 'new', label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => {
        setTab(id)
        scroller.current?.scrollTo({ left: 0 })
      }}
      className={`rounded-full px-5 py-2 text-sm transition ${tab === id ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
    >
      {label}
    </button>
  )

  return (
    <section className="py-20 sm:py-28" aria-labelledby="collections-title">
      <div className="container-x">
        <SectionHeader align="left" eyebrow="Customer favourites" title={<span id="collections-title">Best Sellers &amp; New Arrivals</span>}>
          <div className="flex items-center gap-3">
            <div role="tablist" aria-label="Collection" className="flex rounded-full bg-sand p-1">
              {tabBtn('best', 'Best Sellers')}
              {tabBtn('new', 'New Arrivals')}
            </div>
            <div className="hidden gap-2 md:flex">
              <button type="button" onClick={() => scrollBy(-1)} className="rounded-full border border-line bg-white p-2.5 transition hover:border-ink" aria-label="Scroll left">
                <ArrowLeft className="size-4" />
              </button>
              <button type="button" onClick={() => scrollBy(1)} className="rounded-full border border-line bg-white p-2.5 transition hover:border-ink" aria-label="Scroll right">
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </SectionHeader>

        <ul ref={scroller} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 sm:mx-0 sm:px-0">
          {items.map((p) => (
            <li key={`${tab}-${p.id}`} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[calc(25%-0.95rem)]">
              <ProductCard product={p} isNew={NEW_IDS.has(p.id)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- About / Why Choose Us ---------- */

const REASONS = [
  { icon: Flower2, title: 'Nursery-grown & healthy', text: 'Plants arrive from trusted growers in Uzbekistan and the Netherlands, then settle in our studio.' },
  { icon: Truck, title: '2-hour city delivery', text: 'Careful couriers deliver across Tashkent, with a photo of your plant before it leaves.' },
  { icon: HeartHandshake, title: '14-day healthy-arrival promise', text: 'If your plant arrives damaged, we replace it — no questions asked.' },
  { icon: Award, title: 'Plant-care experts', text: 'Every plant is hand-potted and quality-checked by our experienced studio team.' },
]

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-sage-light/60 py-20 sm:py-28">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="relative mx-auto max-w-md lg:max-w-none">
            <Img
              id="1416879595882-3373a0480b5b"
              alt="Repotting a plant with fresh soil in our studio"
              ratio={4 / 5}
              sizes="(min-width:1024px) 40vw, 90vw"
              className="aspect-[4/5] rounded-t-[12rem] rounded-b-[2rem] shadow-lift"
            />
            <div className="absolute -bottom-6 -left-2 rounded-3xl bg-white p-5 shadow-soft sm:-left-8 sm:p-6">
              <p className="font-display text-5xl text-rose">10+</p>
              <p className="mt-1 text-sm text-muted">years of growing
                <br />greener homes</p>
            </div>
            <div className="absolute top-8 -right-2 hidden items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm shadow-soft sm:flex lg:-right-6">
              <Sparkles className="size-4 text-rose" aria-hidden /> Potted with love
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">About us · Why choose us</p>
            <h2 className="heading mt-3">
              A studio built on <em className="text-rose italic">greenery</em> &amp; care
            </h2>
            <p className="mt-5 leading-relaxed text-muted">
              {SITE.name} began as a small corner stall in {SITE.city}. Today our studio grows and pots plants for homes, offices
              and gifts — but every order is still potted and cared for by hand, one plant at a time.
            </p>
          </Reveal>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {REASONS.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 80} className="h-full rounded-3xl bg-white/80 p-6 transition hover:bg-white hover:shadow-soft">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-blush text-rose-dark">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-display text-2xl">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ---------- Testimonials ---------- */

// Replace with real customer reviews before launch.
const TESTIMONIALS = [
  {
    name: 'Malika R.',
    role: 'New home',
    text: 'The Monstera Deliciosa was even bigger and healthier than the photos. Beautifully potted and delivered right on time!',
  },
  {
    name: 'Jasur T.',
    role: 'Office desk',
    text: 'Ordered a snake plant at lunch, it arrived before 3 pm. Well-potted, healthy and still thriving weeks later. My go-to plant shop now.',
  },
  {
    name: 'Dilnoza A.',
    role: 'Corporate gifts',
    text: 'We send potted plants to our partners every month. Elegant pots, friendly service and always on time.',
  },
]

export function Testimonials() {
  return (
    <section className="py-20 sm:py-28" aria-labelledby="testimonials-title">
      <div className="container-x">
        <SectionHeader
          eyebrow="Kind words"
          title={
            <span id="testimonials-title">
              What our <em className="text-rose italic">customers</em> say
            </span>
          }
        />
        <ul className="grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <li key={t.name}>
              <Reveal delay={i * 100} className="relative flex h-full flex-col rounded-[2rem] border border-line bg-white p-8">
                <Quote className="size-9 text-blush-deep" aria-hidden />
                <div className="mt-4 flex gap-0.5 text-rose" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="size-4 fill-current" aria-hidden />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 font-display text-xl leading-snug text-ink">“{t.text}”</blockquote>
                <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span className="flex size-11 items-center justify-center rounded-full bg-sage-light font-display text-lg text-sage-dark" aria-hidden>
                    {t.name[0]}
                  </span>
                  <div>
                    <p className="font-medium">{t.name}</p>
                    <p className="text-sm text-muted">{t.role}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- Instagram gallery ---------- */

const GALLERY = [
  { id: '1459156212016-c812468e2115', alt: 'Assorted succulents in little pots' },
  { id: '1611211232932-da3113c5b960', alt: 'A snake plant in a white pot' },
  { id: '1598880940080-ff9a29891b85', alt: 'A golden pothos in a hanging pot' },
  { id: '1509937528035-ad76254b0356', alt: 'A flowering cactus in bloom' },
  { id: '1572688484438-313a6e50c333', alt: 'A spider plant in a planter' },
  { id: '1463936575829-25148e1db1b8', alt: 'A cluster of potted cacti' },
]

export function InstagramGallery() {
  const handle = SITE.social.instagram.split('/').pop()
  return (
    <section className="pb-20 sm:pb-28" aria-labelledby="insta-title">
      <div className="container-x">
        <Reveal className="mb-10 flex flex-col items-center text-center">
          <p className="eyebrow">Follow our story</p>
          <h2 id="insta-title" className="heading mt-3">
            @{handle}
          </h2>
        </Reveal>
        <ul className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
          {GALLERY.map((g, i) => (
            <li key={g.id}>
              <Reveal delay={i * 60}>
                <a
                  href={SITE.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-square overflow-hidden rounded-2xl"
                  aria-label={`${g.alt} — open Instagram`}
                >
                  <Img id={g.id} alt={g.alt} ratio={1} sizes="(min-width:1024px) 16vw, 33vw" className="h-full [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-110" />
                  <span className="absolute inset-0 flex items-center justify-center bg-rose-dark/0 text-white opacity-0 transition group-hover:bg-rose-dark/40 group-hover:opacity-100">
                    <Instagram className="size-7" aria-hidden />
                  </span>
                </a>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
