import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import { UIProvider } from './context/UIContext'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Shop } from './components/Shop'
import { About, Collections, InstagramGallery, Testimonials } from './components/Sections'
import { Contact, Footer, Newsletter } from './components/Footer'
import { CartDrawer, CheckoutModal, ProductModal, SearchOverlay } from './components/Overlays'
import { ScrollProgress } from './components/ui'

export default function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <UIProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
            Skip to content
          </a>
          <ScrollProgress />
          <Header />
          <main id="main">
            <Hero />
            <Shop />
            <Collections />
            <About />
            <Testimonials />
            <InstagramGallery />
            <Newsletter />
            <Contact />
          </main>
          <Footer />
          <ProductModal />
          <CartDrawer />
          <CheckoutModal />
          <SearchOverlay />
        </UIProvider>
      </CartProvider>
    </ToastProvider>
  )
}
