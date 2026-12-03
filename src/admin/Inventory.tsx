import { useState } from 'react'
import { Loadable, adminApi, useAction, useAdminData, type StockRow } from './shared'

function Row({ row, reload }: { row: StockRow; reload: () => void }) {
  const [value, setValue] = useState(String(row.stock))
  const action = useAction()
  const name = `${row.productName}, ${row.flavourName}, ${row.packLabel}`
  return (
    <tr>
      <th scope="row">{row.productName}<br /><small>{row.flavourName} · {row.packLabel} · {row.sku}{row.active ? '' : ' · inactive'}</small></th>
      <td>{row.reserved}</td>
      <td>{row.stock - row.reserved}</td>
      <td>
        <form className="adm-stock-form" onSubmit={async (event) => {
          event.preventDefault()
          if (await action.run(() => adminApi(`/inventory/${row.variantId}`, { method: 'PUT', body: { stock: Number(value) } }), 'Saved')) reload()
        }}>
          <input type="number" min={row.reserved} step={1} required value={value} onChange={(event) => setValue(event.target.value)} aria-label={`Stock quantity for ${name}`} />
          <button className="button button-dark" disabled={action.busy || value === String(row.stock)} aria-label={`Save stock for ${name}`}>SAVE</button>
        </form>
        {action.feedback}
      </td>
    </tr>
  )
}

export function Inventory() {
  const state = useAdminData<StockRow[]>('/inventory')
  return (
    <>
      <div className="adm-head"><h1>Inventory</h1></div>
      <Loadable state={state}>
        {(rows) => rows.length === 0 ? <p>No variants yet. Add them from a product.</p> : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th scope="col">Variant</th><th scope="col">Reserved</th><th scope="col">Available</th><th scope="col">Stock quantity</th></tr></thead>
            <tbody>{rows.map((row) => <Row key={`${row.variantId}-${row.stock}`} row={row} reload={state.reload} />)}</tbody>
          </table></div>
        )}
      </Loadable>
    </>
  )
}
