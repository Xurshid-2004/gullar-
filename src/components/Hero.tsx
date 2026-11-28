import { ArrowRight, Star } from 'lucide-react'
import { Img } from './ui'
import { useUI } from '../context/UIContext'

export function Hero() {
  const { browseCategory } = useUI()
  return (
    <section id="home" className="relative overflow-hidden">
      {/* Full-bleed hero photo */}
      <div className="absolute inset-0">
        <img
          src="/hero.jpg"
          alt="A florist holding a large bouquet of red and pink roses"
          fetchPriority="high"
          className="h-full w-full object-cover object-[72%_center]"
        />
        {/* Cream wash — bottom on mobile, left on desktop — so the content stays legible */}
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-cream/55 to-cream/5 sm:bg-gradient-to-r sm:from-cream sm:via-cream/60 sm:to-transparent" />
      </div>

      <div className="container-x relative grid min-h-[30rem] items-end gap-10 py-14 sm:min-h-[36rem] sm:items-center lg:min-h-[44rem] lg:py-24">
        <div className="max-w-xl">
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
      </div>
    </section>
  )
}
