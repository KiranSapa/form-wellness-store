import { useState } from 'react'
import { formatPrice } from '../data/catalog'
import { Badge, Loadable, adminApi, date, useAction, useAdminData, type AdminOrder, type Role } from './shared'

export function Orders({ id, role }: { id: string; role: Role }) {
  return id ? <Detail id={id} role={role} /> : <List />
}

function List() {
  const [payment, setPayment] = useState('')
  const [page, setPage] = useState(0)
  const state = useAdminData<{ total: number; orders: AdminOrder[] }>(`/orders?page=${page}&payment=${payment}`)
  return (
    <>
      <div className="adm-head">
        <h1>Orders</h1>
        <label className="adm-inline">Payment
          <select value={payment} onChange={(event) => { setPayment(event.target.value); setPage(0) }}>
            <option value="">All</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option>
          </select>
        </label>
      </div>
      <Loadable state={state}>
        {({ total, orders }) => total === 0 ? <p>No orders match this view yet.</p> : (
          <>
            <div className="adm-table-wrap"><table className="adm-table">
              <thead><tr><th scope="col">Order</th><th scope="col">Placed</th><th scope="col">Customer</th><th scope="col">Total</th><th scope="col">Payment</th><th scope="col">Fulfilment</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <th scope="row"><a href={`#/admin/orders/${order.id}`}>{order.number}</a>{order.needsReview && <> <Badge value="review" /></>}</th>
                    <td>{date(order.createdAt)}</td><td>{order.customerName}</td><td>{formatPrice(order.total)}</td>
                    <td><Badge value={order.paymentStatus} /></td><td><Badge value={order.fulfilmentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
            <div className="adm-actions">
              <button className="text-link" disabled={page === 0} onClick={() => setPage(page - 1)}>PREVIOUS</button>
              <span>{page * 25 + 1}–{page * 25 + orders.length} of {total}</span>
              <button className="text-link" disabled={(page + 1) * 25 >= total} onClick={() => setPage(page + 1)}>NEXT</button>
            </div>
          </>
        )}
      </Loadable>
    </>
  )
}

function Detail({ id, role }: { id: string; role: Role }) {
  const state = useAdminData<AdminOrder>(`/orders/${id}`)
  const action = useAction()
  const update = async (status: string) => {
    if (status === 'cancelled' && !window.confirm('Cancel this order? This cannot be reversed. Refunds must be issued separately in Razorpay.')) return
    if (await action.run(() => adminApi(`/orders/${id}/fulfilment`, { method: 'PUT', body: { status } }), `Marked ${status}.`)) await state.reload()
  }
  return (
    <>
      <a className="back-link" href="#/admin/orders">All orders</a>
      <Loadable state={state}>
        {(order) => (
          <>
            <div className="adm-head"><h1>Order {order.number}</h1><span><Badge value={order.paymentStatus} /> <Badge value={order.fulfilmentStatus} /></span></div>
            {order.needsReview && <p className="form-alert" role="alert">Payment was received after this order was cancelled or its stock had gone. Check stock, then fulfil or refund.</p>}
            <div className="adm-columns">
              <section><h2>Customer</h2><p>{order.customerName}<br /><a href={`mailto:${order.email}`}>{order.email}</a><br /><a href={`tel:+91${order.phone}`}>+91 {order.phone}</a></p></section>
              <section><h2>Shipping address</h2><p>{order.address.street}<br />{order.address.city}, {order.address.state} {order.address.pin}</p>{order.address.instructions && <p><b>Instructions:</b> {order.address.instructions}</p>}</section>
              <section><h2>Payment</h2><p>{order.paymentMethod} · {order.deliveryMethod} delivery<br />{date(order.createdAt)}{order.gatewayPaymentId && <><br />Ref: {order.gatewayPaymentId}</>}</p></section>
            </div>
            <div className="adm-table-wrap"><table className="adm-table">
              <thead><tr><th scope="col">Item</th><th scope="col">SKU</th><th scope="col">Qty</th><th scope="col">Amount</th></tr></thead>
              <tbody>{order.items.map((item) => <tr key={item.sku}><th scope="row">{item.productName} · {item.flavourName} · {item.packLabel}</th><td>{item.sku}</td><td>{item.quantity}</td><td>{formatPrice(item.unitPrice * item.quantity)}</td></tr>)}</tbody>
            </table></div>
            <p className="adm-totals">Subtotal {formatPrice(order.subtotal)} · Discount {formatPrice(order.discount)}{order.coupon && ` (${order.coupon})`} · Shipping {formatPrice(order.shipping)} · GST included {formatPrice(order.tax)} · <b>Total {formatPrice(order.total)}</b></p>
            {order.fulfilmentStatus !== 'cancelled' && (
              <div className="adm-actions" role="group" aria-label="Update fulfilment status">
                {(['unfulfilled', 'packed', 'shipped', 'delivered'] as const).map((status) => (
                  <button key={status} className="button button-dark" disabled={action.busy || order.fulfilmentStatus === status || (status !== 'unfulfilled' && order.paymentStatus !== 'paid')} onClick={() => update(status)}>{status.toUpperCase()}</button>
                ))}
                {role === 'admin' && !['shipped', 'delivered'].includes(order.fulfilmentStatus) && <button className="button adm-danger" disabled={action.busy} onClick={() => update('cancelled')}>CANCEL ORDER</button>}
              </div>
            )}
            {order.paymentStatus !== 'paid' && <p>Fulfilment unlocks once payment is confirmed.</p>}
            {action.feedback}
          </>
        )}
      </Loadable>
    </>
  )
}
