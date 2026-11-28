import { ArrowUpRight } from 'lucide-react'
import { CATEGORIES, PRODUCTS } from '../data/catalog'
import { useUI } from '../context/UIContext'
import { Img, Reveal, SectionHeader } from './ui'

export function Categories() {
  const { browseCategory } = useUI()
  return (
    <section id="categories" className="py-20 sm:py-28">
      <div className="container-x">
        <SectionHeader
          eyebrow="Collections"
          title={
            <>
              Find your perfect <em className="text-rose italic">plant</em>
            </>
          }
          text="From hardy succulents to lush foliage — every plant is potted and nurtured by hand in our Tashkent studio."
        />
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => {
            const count = PRODUCTS.filter((p) => p.category === c.slug).length
            return (
              <li key={c.slug}>
                <Reveal delay={(i % 3) * 90}>
                  <button
                    type="button"
                    onClick={() => browseCategory(c.slug)}
                    className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] text-left sm:aspect-[5/4]"
                    aria-label={`Browse ${c.name}`}
                  >
                    <Img
                      id={c.image}
                      alt=""
                      ratio={5 / 4}
                      sizes="(min-width:1024px) 33vw, 50vw"
                      className="absolute inset-0 [&_img]:transition-transform [&_img]:duration-[1.2s] group-hover:[&_img]:scale-110"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent transition-opacity group-hover:from-ink/80" />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-6">
                      <span>
                        <span className="block font-display text-2xl leading-tight text-white sm:text-3xl">{c.name}</span>
                        <span className="mt-1 block text-xs text-white/80 sm:text-sm">
                          {c.blurb} · {count} {count === 1 ? 'item' : 'items'}
                        </span>
                      </span>
                      <span className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-white/90 text-ink transition group-hover:bg-rose group-hover:text-white sm:flex">
                        <ArrowUpRight className="size-5 transition-transform group-hover:rotate-45" aria-hidden />
                      </span>
                    </span>
                  </button>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
