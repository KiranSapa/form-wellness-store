import { useEffect, useState } from 'react'

export type Route =
  | { page: 'home'; anchor: string }
  | { page: 'product'; slug: string }
  | { page: 'collection'; slug: string }
  | { page: 'checkout' }
  | { page: 'account' }
  | { page: 'order'; id: string; token: string }
  | { page: 'admin'; section: string; id: string }
  | { page: 'tools'; anchor: string }

function parse(hash: string): Route {
  const product = hash.match(/^#\/products\/([\w-]+)/)
  if (product) return { page: 'product', slug: product[1] }
  const collection = hash.match(/^#\/collections\/([\w-]+)/)
  if (collection) return { page: 'collection', slug: collection[1] }
  if (hash.startsWith('#/checkout')) return { page: 'checkout' }
  if (hash.startsWith('#/account')) return { page: 'account' }
  const order = hash.match(/^#\/order\/([\w-]+)\/([\w-]+)/)
  if (order) return { page: 'order', id: order[1], token: order[2] }
  const admin = hash.match(/^#\/admin(?:\/([\w-]+))?(?:\/([\w-]+))?/)
  if (admin) return { page: 'admin', section: admin[1] ?? 'overview', id: admin[2] ?? '' }
  const tools = hash.match(/^#\/tools(?:\/([\w-]+))?/)
  if (tools) return { page: 'tools', anchor: tools[1] ?? '' }
  return { page: 'home', anchor: hash.replace(/^#/, '') }
}

/**
 * Minimal hash router. "#/products/<slug>", "#/collections/<slug>", "#/checkout" and "#/tools" are pages; any other hash
 * (e.g. "#collection") is an in-page anchor on the home page. Works on static hosting
 * with no server rewrites.
 */
export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export const productHref = (slug: string) => `#/products/${slug}`
export const collectionHref = (slug: string) => `#/collections/${slug}`
export const CHECKOUT_HREF = '#/checkout'
export const TOOLS_HREF = '#/tools'
export const ACCOUNT_HREF = '#/account'
export const orderHref = (id: string, token: string) => `#/order/${id}/${token}`

export function navigate(hash: string) {
  if (window.location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'))
  else window.location.hash = hash
}
