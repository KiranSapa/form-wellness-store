import { useCallback, useState } from 'react'
import { Announcement } from './components/Announcement'
import { CartDrawer } from './components/CartDrawer'
import { Categories } from './components/Categories'
import { FeaturedProduct } from './components/FeaturedProduct'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { MobileMenu } from './components/MobileMenu'
import { Newsletter } from './components/Newsletter'
import { Philosophy } from './components/Philosophy'
import { Principles } from './components/Principles'
import { Ticker } from './components/Ticker'
import { Toast } from './components/Toast'
import { findFlavour, findProduct, performanceProduct } from './data/catalog'
import { useActiveSection } from './hooks/useActiveSection'
import { useCart } from './hooks/useCart'
import { useToast } from './hooks/useToast'
import type { FlavourId } from './types'

const SECTIONS = ['categories', 'performance', 'philosophy', 'footer']

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [flavourId, setFlavourId] = useState<FlavourId>(performanceProduct.flavours[0].id)
  const cart = useCart()
  const toast = useToast()
  const activeSection = useActiveSection(SECTIONS)

  const addToCart = useCallback(
    (productId: string, flavourId: FlavourId) => {
      const product = findProduct(productId)
      const flavour = product && findFlavour(product, flavourId)
      cart.add(productId, flavourId)
      toast.show(`${flavour?.name ?? 'Item'} added to your demo bag`)
    },
    [cart, toast],
  )

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <Announcement />
      <Header
        cartCount={cart.count}
        activeSection={activeSection}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />
      <MobileMenu
        open={menuOpen}
        cartCount={cart.count}
        onClose={() => setMenuOpen(false)}
        onOpenCart={() => setCartOpen(true)}
      />

      <main id="main">
        <span id="home" className="anchor-top" />
        <Hero
          flavours={performanceProduct.flavours}
          onPickFlavour={(id) => {
            setFlavourId(id)
            document.getElementById('performance')?.scrollIntoView({
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            })
          }}
        />
        <Ticker />
        <Categories />
        <FeaturedProduct
          product={performanceProduct}
          flavourId={flavourId}
          onFlavourChange={setFlavourId}
          onAdd={addToCart}
        />
        <Philosophy />
        <Principles />
        <Newsletter />
      </main>

      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} />
      <Toast message={toast.message} />
    </div>
  )
}

export default App
