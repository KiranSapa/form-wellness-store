import { Fragment, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Account } from './components/Account'
import { Announcement } from './components/Announcement'
import { CartDrawer } from './components/CartDrawer'
import { Categories } from './components/Categories'
import { Checkout } from './components/Checkout'
import { Collection } from './components/Collection'
import { CollectionPage } from './components/CollectionPage'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { MobileMenu } from './components/MobileMenu'
import { MobileStickyCta } from './components/MobileStickyCta'
import { Newsletter } from './components/Newsletter'
import { OrderStatus } from './components/OrderStatus'
import type { AddToBag } from './components/ProductCard'
import { ProductDetail } from './components/ProductDetail'
import { SachetStory } from './components/SachetStory'
import { Science } from './components/Science'
import { SearchOverlay } from './components/SearchOverlay'
import { Toast } from './components/Toast'
import { Tools } from './components/Tools'
import { WishlistDrawer } from './components/WishlistDrawer'
import { findFlavour, findProduct, findVariant, performanceProduct } from './data/catalog'
import { sectionOrder } from './data/content'
import { useActiveSection } from './hooks/useActiveSection'
import { useCart } from './hooks/useCart'
import { navigate, productHref, useHashRoute } from './hooks/useHashRoute'
import { useToast } from './hooks/useToast'
import { useAccount } from './lib/account'
import { useWishlist } from './hooks/useWishlist'
import type { FlavourId, Product } from './types'

// The dashboard is a separate chunk that shoppers never download.
const AdminApp = lazy(() => import('./admin/AdminApp'))

const SECTIONS = ['categories', 'science', 'collection', 'footer']
const motionBehaviour = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [flavourId, setFlavourId] = useState<FlavourId>(performanceProduct.flavours[0].id)
  const [query, setQuery] = useState('')
  const cart = useCart()
  const account = useAccount()
  const wishlist = useWishlist()
  const toast = useToast()
  const route = useHashRoute()
  const pageKey = route.page === 'product' || route.page === 'collection' ? `${route.page}:${route.slug}` : route.page
  const activeSection = useActiveSection(SECTIONS, pageKey)
  const previousPage = useRef(pageKey)

  // Page changes start at the top; returning home honours the anchor (#collection etc.).
  useEffect(() => {
    if (pageKey !== previousPage.current) {
      if (route.page === 'home') {
        const anchor = route.anchor
        requestAnimationFrame(() => {
          const target = anchor ? document.getElementById(anchor) : null
          if (target) target.scrollIntoView({ behavior: 'instant' })
          else window.scrollTo({ top: 0, behavior: 'instant' })
        })
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }
    previousPage.current = pageKey
  }, [route, pageKey])

  const addToCart = useCallback<AddToBag>(
    (line, quantity = 1) => {
      const product = findProduct(line.productId)
      const flavour = product && findFlavour(product, line.flavourId)
      const variant = product && findVariant(product, line.variantId)
      cart.add(line, quantity)
      toast.show(
        `${quantity > 1 ? `${quantity} × ` : ''}${product?.name ?? 'Item'} ${flavour?.name ?? ''}${variant ? ` (${variant.servings})` : ''} added to your bag`,
      )
    },
    [cart, toast],
  )

  const toggleWishlist = useCallback(
    (product: Product) => {
      const saved = wishlist.toggle(product.id)
      toast.show(saved ? `${product.name} saved to your wishlist` : `${product.name} removed from your wishlist`)
    },
    [wishlist, toast],
  )

  const notify = useCallback(
    (product: Product) => {
      toast.show(`Join the list below to hear when ${product.name} launches`)
      navigate('#newsletter')
      document.getElementById('newsletter')?.scrollIntoView({ behavior: motionBehaviour() })
    },
    [toast],
  )

  const searchAll = useCallback((value: string) => {
    setQuery(value)
    setSearchOpen(false)
    navigate('#collection')
    // Wait for the overlay to close and release the scroll lock before scrolling.
    window.setTimeout(() => document.getElementById('collection')?.scrollIntoView({ behavior: motionBehaviour() }), 60)
  }, [])

  if (route.page === 'admin') {
    return (
      <Suspense fallback={<p role="status" style={{ padding: 32 }}>Loading dashboard…</p>}>
        <AdminApp section={route.section} id={route.id} />
      </Suspense>
    )
  }

  let page
  if (route.page === 'product') {
    page = (
      <ProductDetail
        key={route.slug}
        slug={route.slug}
        initialFlavour={flavourId}
        onAdd={addToCart}
        onNotify={notify}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
      />
    )
  } else if (route.page === 'collection') {
    page = (
      <CollectionPage
        key={route.slug}
        slug={route.slug}
        onAdd={addToCart}
        onNotify={notify}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
      />
    )
  } else if (route.page === 'checkout') {
    page = <Checkout cart={cart} account={account} onToast={toast.show} />
  } else if (route.page === 'account') {
    page = <Account account={account} />
  } else if (route.page === 'order') {
    page = <OrderStatus key={route.id} id={route.id} token={route.token} cart={cart} />
  } else if (route.page === 'tools') {
    page = <Tools />
  } else {
    page = (
      <main id="main">
        <span id="home" className="anchor-top" />
        <Hero
          flavours={performanceProduct.flavours.filter((item) => item.pouch)}
          onPickFlavour={(id) => {
            setFlavourId(id)
            navigate(productHref(performanceProduct.slug))
          }}
          onShopFlavour={(id) => {
            setFlavourId(id)
            navigate(productHref(performanceProduct.slug))
          }}
        />
        <SachetStory />
        {/* Order and visibility are set in the admin dashboard. */}
        {sectionOrder().map((id) => (
          <Fragment key={id}>
            {id === 'science' && <Science />}
            {id === 'categories' && <Categories />}
            {id === 'collection' && (
              <Collection
                query={query}
                onQueryChange={setQuery}
                onAdd={addToCart}
                onNotify={notify}
                wishlist={wishlist}
                onToggleWishlist={toggleWishlist}
              />
            )}
            {id === 'newsletter' && <Newsletter />}
          </Fragment>
        ))}
        <MobileStickyCta />
      </main>
    )
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <Announcement />
      <Header
        cartCount={cart.count}
        wishlistCount={wishlist.count}
        activeSection={route.page === 'home' ? activeSection : ''}
        page={pageKey}
        showAccount={account.available}
        signedIn={Boolean(account.user)}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
      />
      <MobileMenu
        open={menuOpen}
        showAccount={account.available}
        signedIn={Boolean(account.user)}
        cartCount={cart.count}
        wishlistCount={wishlist.count}
        onClose={() => setMenuOpen(false)}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
      />

      {page}

      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} />
      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlist={wishlist}
        onAdd={addToCart}
        onNotify={notify}
      />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} onSeeAll={searchAll} />
      <Toast message={toast.message} />
    </div>
  )
}

export default App
