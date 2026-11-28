import { ArrowRight, Leaf, Star } from 'lucide-react'
import { Img } from './ui'
import { useUI } from '../context/UIContext'

export function Hero() {
  const { browseCategory } = useUI()
  return (
    <section id="home" className="relative overflow-hidden">
      {/* Ambient backdrop — the same photo, heavily blurred, so the low-res source reads as a soft colour wash. */}
      <div className="absolute inset-0">
        <img src="/hero.jpg" alt="" aria-hidden="true" className="h-full w-full scale-125 object-cover blur-2xl" />
        <div className="absolute inset-0 bg-cream/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-cream/55 to-cream/25" />
      </div>

      <div className="container-x relative grid min-h-[30rem] items-center gap-10 py-14 sm:min-h-[34rem] lg:min-h-[42rem] lg:grid-cols-[1fr_0.92fr] lg:gap-14 lg:py-20">
        <div className="order-2 max-w-2xl lg:order-1">
          <div className="animate-fade-up flex flex-wrap gap-3">
            <button type="button" onClick={() => browseCategory('all')} className="btn-primary group !px-7 !py-3.5">
              Shop Plants
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
            <a href="#shop" className="btn-outline !px-7 !py-3.5">
              Explore Collections
            </a>
          </div>

          <div className="animate-fade-up mt-10 flex items-center gap-4 [animation-delay:480ms]">
            <div className="flex -space-x-3" aria-hidden>
              {['1485955900006-10f4d324d411', '1485841890310-6a055c88698a', '1593691509543-c55fb32d8de5'].map((id) => (
                <Img key={id} id={id} alt="" ratio={1} sizes="44px" className="size-11 rounded-full border-2 border-cream" />
              ))}
            </div>
            <div className="text-sm">
              <div className="flex items-center gap-1 text-rose" aria-label="Rated 4.9 out of 5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-3.5 fill-current" aria-hidden />
                ))}
                <span className="ml-1 font-medium text-ink">4.9</span>
              </div>
              <p className="text-muted">Loved by 12 000+ happy customers</p>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="animate-fade-up relative mx-auto w-full max-w-xs sm:max-w-sm [animation-delay:120ms]">
            {/* Soft decorative glow behind the photo for depth */}
            <div className="pointer-events-none absolute -inset-5 -z-10 rounded-[3rem] bg-blush/60 blur-3xl" aria-hidden />
            <div className="pointer-events-none absolute -right-6 -top-6 -z-10 size-28 rounded-full bg-sage-light/70 blur-2xl" aria-hidden />
            <img
              src="/hero.jpg"
              alt="A customer holding an armful of red tulips"
              loading="eager"
              fetchPriority="high"
              className="aspect-[3/4] w-full rounded-[2rem] object-cover shadow-lift"
            />
            <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-ink/5" />
            {/* Floating accent badge */}
            <div className="absolute -bottom-4 -left-3 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2.5 text-sm shadow-soft backdrop-blur sm:-left-6">
              <Leaf className="size-4 text-rose" aria-hidden /> Fresh picks, every week
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
