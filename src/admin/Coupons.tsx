import { useState, type FormEvent } from 'react'
import { formatPrice } from '../data/catalog'
import { Badge, Loadable, adminApi, date, useAction, useAdminData, type Coupon } from './shared'

const BLANK = { code: '', discountType: 'percent' as Coupon['discountType'], discountValue: '', minSubtotal: '0', expires: '', active: true }

/** datetime-local wants local time without a zone. */
const toLocal = (iso: string) => {
  const value = new Date(iso)
  return new Date(value.getTime() - value.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export function Coupons() {
  const state = useAdminData<Coupon[]>('/coupons')
  const [form, setForm] = useState(BLANK)
  const [editing, setEditing] = useState(false)
  const action = useAction()
  const reset = () => { setForm(BLANK); setEditing(false) }

  const save = async (event: FormEvent) => {
    event.preventDefault()
    const body = {
      code: form.code, discountType: form.discountType, discountValue: Number(form.discountValue), minSubtotal: Number(form.minSubtotal),
      expiresAt: form.expires ? new Date(form.expires).toISOString() : null, active: form.active,
    }
    if (await action.run(() => adminApi('/coupons', { body }), 'Coupon saved.')) { reset(); await state.reload() }
  }

  const remove = async (code: string) => {
    if (!window.confirm(`Delete coupon ${code}?`)) return
    if (await action.run(() => adminApi(`/coupons/${encodeURIComponent(code)}`, { method: 'DELETE' }), 'Coupon deleted.')) await state.reload()
  }

  return (
    <>
      <div className="adm-head"><h1>Coupons</h1></div>
      <form onSubmit={save} className="adm-form">
        <fieldset>
          <legend>{editing ? `Edit ${form.code}` : 'New coupon'}</legend>
          <div className="adm-grid">
            <div className="field"><label>Code<input required readOnly={editing} pattern="[A-Za-z0-9_\-]{3,32}" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></label></div>
            <div className="field"><label>Discount type<select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as Coupon['discountType'] })}><option value="percent">Percentage</option><option value="fixed">Fixed amount (₹)</option></select></label></div>
            <div className="field"><label>Discount value<input type="number" required min={1} max={form.discountType === 'percent' ? 90 : 1000000} value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} /></label></div>
            <div className="field"><label>Minimum subtotal (₹)<input type="number" required min={0} value={form.minSubtotal} onChange={(e) => setForm({ ...form, minSubtotal: e.target.value })} /></label></div>
            <div className="field"><label>Expires (optional)<input type="datetime-local" value={form.expires} onChange={(e) => setForm({ ...form, expires: e.target.value })} /></label></div>
            <label className="adm-check"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active</label>
          </div>
          <div className="adm-actions">
            <button className="button button-dark" disabled={action.busy}>SAVE COUPON</button>
            {editing && <button type="button" className="text-link" onClick={reset}>CANCEL EDIT</button>}
          </div>
        </fieldset>
      </form>
      {action.feedback}
      <Loadable state={state}>
        {(coupons) => coupons.length === 0 ? <p>No coupons yet.</p> : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th scope="col">Code</th><th scope="col">Discount</th><th scope="col">Minimum</th><th scope="col">Expires</th><th scope="col">State</th><th scope="col">Actions</th></tr></thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code}>
                  <th scope="row">{c.code}</th>
                  <td>{c.discountType === 'percent' ? `${c.discountValue}%` : formatPrice(c.discountValue)}</td>
                  <td>{formatPrice(c.minSubtotal)}</td>
                  <td>{c.expiresAt ? date(c.expiresAt) : 'Never'}</td>
                  <td><Badge value={!c.active ? 'inactive' : c.expiresAt && new Date(c.expiresAt) <= new Date() ? 'expired' : 'active'} /></td>
                  <td>
                    <button className="link-button" onClick={() => { setEditing(true); setForm({ code: c.code, discountType: c.discountType, discountValue: String(c.discountValue), minSubtotal: String(c.minSubtotal), expires: c.expiresAt ? toLocal(c.expiresAt) : '', active: c.active }) }}>Edit</button>{' '}
                    <button className="link-button" onClick={() => remove(c.code)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </Loadable>
    </>
  )
}
