import { useState } from 'react'
import { formatPrice } from '../data/catalog'
import { Loadable, useAdminData, type StockRow } from './shared'

type Point = { day: string; revenue: number; orders: number }
type Data = { revenue: number; orders: number; pending: number; toFulfil: number; needsReview: number; series: Point[]; lowStock: StockRow[] }

const shortDay = (day: string) => new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

function RevenueChart({ series }: { series: Point[] }) {
  const [active, setActive] = useState<Point | null>(null)
  const max = Math.max(...series.map((point) => point.revenue), 1)
  const best = series.reduce((a, b) => (b.revenue > a.revenue ? b : a), series[0])
  return (
    <figure className="adm-chart">
      <figcaption aria-live="polite">
        {active
          ? `${shortDay(active.day)}: ${formatPrice(active.revenue)} from ${active.orders} orders`
          : best.revenue ? `Daily revenue. Best day ${shortDay(best.day)}, ${formatPrice(best.revenue)}.` : 'No paid orders in this period yet.'}
      </figcaption>
      <span className="adm-chart-max">{formatPrice(max === 1 ? 0 : max)}</span>
      <div className="adm-bars" onMouseLeave={() => setActive(null)}>
        {series.map((point) => (
          <button key={point.day} type="button" aria-label={`${shortDay(point.day)}: ${formatPrice(point.revenue)}, ${point.orders} orders`} onMouseEnter={() => setActive(point)} onFocus={() => setActive(point)} onClick={() => setActive(point)}>
            <i style={{ height: `${(point.revenue / max) * 100}%` }} />
          </button>
        ))}
      </div>
      <div className="adm-axis"><span>{shortDay(series[0].day)}</span><span>{shortDay(series[series.length - 1].day)}</span></div>
      <details>
        <summary>View as table</summary>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th scope="col">Day</th><th scope="col">Orders</th><th scope="col">Revenue</th></tr></thead>
            <tbody>{series.map((point) => <tr key={point.day}><th scope="row">{shortDay(point.day)}</th><td>{point.orders}</td><td>{formatPrice(point.revenue)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}

export function Overview() {
  const [days, setDays] = useState(30)
  const state = useAdminData<Data>(`/overview?days=${days}`)
  return (
    <>
      <div className="adm-head">
        <h1>Sales overview</h1>
        <label className="adm-inline">Period
          <select value={days} onChange={(event) => setDays(Number(event.target.value))}>
            {[7, 30, 90].map((value) => <option key={value} value={value}>Last {value} days</option>)}
          </select>
        </label>
      </div>
      <Loadable state={state}>
        {(data) => (
          <>
            <dl className="adm-stats">
              <div><dt>Revenue</dt><dd>{formatPrice(data.revenue)}</dd></div>
              <div><dt>Paid orders</dt><dd>{data.orders}</dd></div>
              <div><dt>Average order</dt><dd>{formatPrice(data.orders ? Math.round(data.revenue / data.orders) : 0)}</dd></div>
              <div><dt>To fulfil</dt><dd>{data.toFulfil}</dd></div>
              <div><dt>Awaiting payment</dt><dd>{data.pending}</dd></div>
            </dl>
            {data.needsReview > 0 && <p className="form-alert" role="alert">{data.needsReview} paid order(s) need review: payment arrived after cancellation or after stock ran out. Check <a href="#/admin/orders">Orders</a>.</p>}
            <RevenueChart series={data.series} />
            <h2>Low-stock alerts</h2>
            {data.lowStock.length === 0 ? <p>Every active variant is above the low-stock threshold.</p> : (
              <ul className="adm-alerts">
                {data.lowStock.map((row) => <li key={row.variantId}><span>{row.productName} · {row.flavourName} · {row.packLabel}</span><b>{row.stock - row.reserved} available</b></li>)}
              </ul>
            )}
            <a className="text-link" href="#/admin/inventory">MANAGE INVENTORY</a>
          </>
        )}
      </Loadable>
    </>
  )
}
