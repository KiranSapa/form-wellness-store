import { useState, type FormEvent } from 'react'
import { formatPrice } from '../data/catalog'
import { navigate } from '../hooks/useHashRoute'
import { Badge, Loadable, adminApi, useAction, useAdminData, type AdminProduct, type AdminVariant, type Role } from './shared'

const BLANK: AdminProduct = {
  id: null, name: '', slug: '', descriptor: '', description: '', category: 'athlete', status: 'coming-soon', price: null, compareAtPrice: null,
  images: [], ingredients: [], details: { format: '', body: '' }, active: false, sortOrder: 100, flavours: [], variants: [],
}

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function Products({ id, role }: { id: string; role: Role }) {
  const state = useAdminData<AdminProduct[]>('/products')
  return (
    <Loadable state={state}>
      {(products) => {
        if (id && role === 'admin') {
          const product = id === 'new' ? BLANK : products.find((item) => item.id === id)
          return product ? <Editor key={id} initial={product} reload={state.reload} /> : <p role="status">Product not found. <a href="#/admin/products">Back to products</a></p>
        }
        return (
          <>
            <div className="adm-head"><h1>Products</h1>{role === 'admin' && <a className="button button-dark" href="#/admin/products/new">NEW PRODUCT</a>}</div>
            {products.length === 0 ? <p>No products yet. Create one, or run supabase/seed.sql.</p> : (
              <div className="adm-table-wrap"><table className="adm-table">
                <thead><tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">From</th><th scope="col">Available</th><th scope="col">State</th></tr></thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <th scope="row">{role === 'admin' ? <a href={`#/admin/products/${product.id}`}>{product.name} {product.descriptor}</a> : `${product.name} ${product.descriptor}`}</th>
                      <td>{product.category}</td>
                      <td>{formatPrice(product.price)}</td>
                      <td>{product.variants.reduce((sum, variant) => sum + variant.stock - variant.reserved, 0)}</td>
                      <td><Badge value={product.active ? product.status : 'hidden'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            )}
          </>
        )
      }}
    </Loadable>
  )
}

function Upload({ label, onUploaded }: { label: string; onUploaded: (url: string) => void }) {
  const action = useAction()
  return (
    <div className="adm-upload">
      <label>{label}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={action.busy}
          onChange={(event) => {
            const input = event.target
            const file = input.files?.[0]
            if (file) void action.run(async () => onUploaded((await adminApi<{ url: string }>('/uploads', { file })).url), 'Uploaded. Save the product to keep it.')
            input.value = ''
          }}
        />
      </label>
      {action.busy && <span role="status">Uploading…</span>}
      {action.feedback}
    </div>
  )
}

function Editor({ initial, reload }: { initial: AdminProduct; reload: () => void }) {
  const [product, setProduct] = useState(initial)
  const [ingredients, setIngredients] = useState(initial.ingredients.join('\n'))
  const action = useAction()
  const set = (patch: Partial<AdminProduct>) => setProduct((current) => ({ ...current, ...patch }))
  const setFlavour = (index: number, patch: Partial<AdminProduct['flavours'][number]>) =>
    setProduct((current) => ({ ...current, flavours: current.flavours.map((item, i) => (i === index ? { ...item, ...patch } : item)) }))
  const setVariant = (index: number, patch: Partial<AdminVariant>) =>
    setProduct((current) => ({ ...current, variants: current.variants.map((item, i) => (i === index ? { ...item, ...patch } : item)) }))

  const save = async (event: FormEvent) => {
    event.preventDefault()
    let saved: AdminProduct | undefined
    const ok = await action.run(async () => {
      const { price: _price, ...rest } = product
      saved = await adminApi<AdminProduct>('/products', {
        body: {
          ...rest,
          ingredients: ingredients.split('\n').map((line) => line.trim()).filter(Boolean),
          details: { format: product.details.format ?? '', body: product.details.body ?? '' },
          variants: product.variants.map(({ id: _id, reserved: _reserved, ...variant }) => variant),
        },
      })
    }, 'Product saved. Shoppers see the change when they next load the site.')
    if (ok && saved) {
      setProduct(saved)
      reload()
      if (!initial.id) navigate(`#/admin/products/${saved.id}`)
    }
  }

  const remove = async () => {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone. Past orders keep their details.`)) return
    if (await action.run(() => adminApi(`/products/${product.id}`, { method: 'DELETE' }), 'Deleted.')) {
      reload()
      navigate('#/admin/products')
    }
  }

  const text = (label: string, value: string, onChange: (value: string) => void, props: Record<string, unknown> = {}) => (
    <div className="field"><label>{label}<input value={value} onChange={(event) => onChange(event.target.value)} {...props} /></label></div>
  )

  return (
    <form onSubmit={save} className="adm-form">
      <a className="back-link" href="#/admin/products">All products</a>
      <div className="adm-head"><h1>{initial.id ? `Edit ${initial.name}` : 'New product'}</h1></div>

      <fieldset>
        <legend>Product</legend>
        <div className="adm-grid">
          {text('Name *', product.name, (name) => set({ name, ...(initial.id ? {} : { slug: slugify(name) }) }), { required: true, minLength: 2 })}
          {text('Slug * (page address)', product.slug, (slug) => set({ slug }), { required: true, pattern: '[a-z0-9]+(-[a-z0-9]+)*' })}
          {text('Descriptor', product.descriptor, (descriptor) => set({ descriptor }))}
          <div className="field"><label>Category<select value={product.category} onChange={(e) => set({ category: e.target.value as AdminProduct['category'] })}><option value="athlete">Athlete</option><option value="men">Men</option><option value="women">Women</option></select></label></div>
          <div className="field"><label>Selling status<select value={product.status} onChange={(e) => set({ status: e.target.value as AdminProduct['status'] })}><option value="available">Available</option><option value="coming-soon">Coming soon</option></select></label></div>
          {text('MRP (₹), smallest pack, if no pack MRP', product.compareAtPrice?.toString() ?? '', (v) => set({ compareAtPrice: v ? Number(v) : null }), { type: 'number', min: 1, step: 1 })}
          {text('Format, e.g. 30 sachets', product.details.format ?? '', (format) => set({ details: { ...product.details, format } }))}
          {text('Sort order', String(product.sortOrder), (v) => set({ sortOrder: Number(v) }), { type: 'number', min: 0, step: 1 })}
        </div>
        <div className="field"><label>Description<textarea rows={3} value={product.description} onChange={(e) => set({ description: e.target.value })} /></label></div>
        <div className="field"><label>Product details<textarea rows={4} value={product.details.body ?? ''} onChange={(e) => set({ details: { ...product.details, body: e.target.value } })} /></label></div>
        <div className="field"><label>Ingredients (one per line)<textarea rows={4} value={ingredients} onChange={(e) => setIngredients(e.target.value)} /></label></div>
        <label className="adm-check"><input type="checkbox" checked={product.active} onChange={(e) => set({ active: e.target.checked })} /> Visible in the store</label>
      </fieldset>

      <fieldset>
        <legend>Product images</legend>
        <ul className="adm-images">
          {product.images.map((url) => <li key={url}><img src={url} alt="" /><button type="button" className="link-button" onClick={() => set({ images: product.images.filter((item) => item !== url) })}>Remove</button></li>)}
        </ul>
        <Upload label="Upload image (max 5 MB)" onUploaded={(url) => setProduct((c) => ({ ...c, images: [...c.images, url] }))} />
      </fieldset>

      <fieldset>
        <legend>Flavours</legend>
        {product.flavours.map((flavour, index) => (
          <div className="adm-row" key={index}>
            {text('Name', flavour.name, (name) => setFlavour(index, { name }), { required: true })}
            {text('Slug', flavour.slug, (slug) => {
              set({ variants: product.variants.map((v) => (v.flavour === flavour.slug ? { ...v, flavour: slug } : v)) })
              setFlavour(index, { slug })
            }, { required: true, readOnly: initial.flavours.some((f) => f.slug === flavour.slug) })}
            <div className="field"><label>Colour<input type="color" value={flavour.colour} onChange={(e) => setFlavour(index, { colour: e.target.value })} /></label></div>
            <div>
              {flavour.image && <img className="adm-thumb" src={flavour.image} alt="" />}
              <Upload label="Photo" onUploaded={(image) => setFlavour(index, { image })} />
            </div>
            <button type="button" className="link-button" onClick={() => set({ flavours: product.flavours.filter((_, i) => i !== index), variants: product.variants.filter((v) => v.flavour !== flavour.slug) })}>Remove flavour</button>
          </div>
        ))}
        <button type="button" className="text-link" onClick={() => set({ flavours: [...product.flavours, { slug: `flavour-${product.flavours.length + 1}`, name: '', colour: '#5f7d5c', image: null }] })}>ADD FLAVOUR</button>
      </fieldset>

      <fieldset>
        <legend>Variants (flavour × pack size)</legend>
        {product.flavours.length === 0 && <p>Add a flavour first.</p>}
        {product.variants.map((variant, index) => (
          <div className="adm-row" key={variant.id || `new-${index}`}>
            <div className="field"><label>Flavour<select value={variant.flavour} disabled={Boolean(variant.id)} onChange={(e) => setVariant(index, { flavour: e.target.value })}>{product.flavours.map((f) => <option key={f.slug} value={f.slug}>{f.name || f.slug}</option>)}</select></label></div>
            {text('Pack code', variant.packCode, (packCode) => setVariant(index, { packCode }), { required: true, readOnly: Boolean(variant.id), pattern: '[A-Za-z0-9_\\-]+' })}
            {text('Pack label', variant.metadata.label, (label) => setVariant(index, { metadata: { ...variant.metadata, label } }), { required: true })}
            {text('Servings', String(variant.metadata.servings), (v) => setVariant(index, { metadata: { ...variant.metadata, servings: Number(v) } }), { type: 'number', min: 1, required: true })}
            {text('Note', variant.metadata.note ?? '', (note) => setVariant(index, { metadata: { ...variant.metadata, note } }))}
            {text('SKU', variant.sku, (sku) => setVariant(index, { sku }), { required: true })}
            {text('Price (₹)', variant.price ? String(variant.price) : '', (v) => setVariant(index, { price: Number(v) }), { type: 'number', min: 1, step: 1, required: true })}
            {text('MRP (₹)', variant.metadata.mrp ? String(variant.metadata.mrp) : '', (v) => setVariant(index, { metadata: { ...variant.metadata, mrp: v ? Number(v) : null } }), { type: 'number', min: 1, step: 1 })}
            {variant.id
              ? <p className="adm-stock">Stock {variant.stock} ({variant.reserved} reserved)<br /><a href="#/admin/inventory">Change in Inventory</a></p>
              : text('Opening stock', String(variant.stock), (v) => setVariant(index, { stock: Number(v) }), { type: 'number', min: 0, step: 1 })}
            <label className="adm-check"><input type="checkbox" checked={variant.active} onChange={(e) => setVariant(index, { active: e.target.checked })} /> Active</label>
            <button type="button" className="link-button" onClick={() => set({ variants: product.variants.filter((_, i) => i !== index) })}>Remove variant</button>
          </div>
        ))}
        <button type="button" className="text-link" disabled={!product.flavours.length} onClick={() => set({ variants: [...product.variants, { id: '', flavour: product.flavours[0].slug, packCode: '', sku: '', price: 0, active: true, stock: 0, reserved: 0, metadata: { label: '', servings: 30, note: '' } }] })}>ADD VARIANT</button>
      </fieldset>

      {action.feedback}
      <div className="adm-actions">
        <button className="button button-dark" type="submit" disabled={action.busy}>{action.busy ? 'SAVING…' : 'SAVE PRODUCT'}</button>
        {initial.id && <button className="button adm-danger" type="button" onClick={remove} disabled={action.busy}>DELETE PRODUCT</button>}
      </div>
    </form>
  )
}
