import {
  Box,
  Download,
  Layers,
  OctagonAlert,
  Package,
  Pencil,
  Plus,
  Star,
  TriangleAlert,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createAdminProductApi,
  downloadCsvFile,
  fetchAdminInventoryApi,
  runAdminBulkActionApi,
  updateAdminProductApi,
} from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatMoney } from '../../utils/helpers'

const STOCK_TABS = ['All', 'In stock', 'Low stock', 'Sold out']

export function AdminInventoryPage() {
  const { showToast } = useMarketplace()
  const [searchParams, setSearchParams] = useSearchParams()
  const [stateFilter, setStateFilter] = useState('All')
  const [q, setQ] = useState('')
  const [data, setData] = useState({
    items: [],
    summary: { skus: 0, units: 0, lowStock: 0, soldOut: 0, featured: 0, threshold: 5 },
    categories: [],
  })
  const [selected, setSelected] = useState([])
  const [editing, setEditing] = useState(() =>
    searchParams.get('new') === '1'
      ? {
          id: null,
          brand: '',
          title: '',
          city: '',
          category: 'Food & drink',
          sku: '',
          price: 499,
          stock: 25,
          story: '',
          photo: '',
          featured: false,
          digital: false,
          status: 'Pending',
          reason: '',
        }
      : null
  )
  const [bulkModal, setBulkModal] = useState(false)
  const [bulkAction, setBulkAction] = useState('Increase stock')
  const [bulkUnits, setBulkUnits] = useState(10)
  const [bulkReason, setBulkReason] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    fetchAdminInventoryApi({ state: stateFilter, q: q.trim() || undefined })
      .then((res) => {
        setData(res)
        setSelected([])
      })
      .catch(() => showToast('Could not load inventory.', 'error'))
  }, [stateFilter, q, showToast])

  useEffect(() => {
    const t = window.setTimeout(load, 160)
    return () => window.clearTimeout(t)
  }, [load])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const toggleAll = () => {
    if (selected.length === data.items.length) setSelected([])
    else setSelected(data.items.map((x) => x.id))
  }

  const toggleOne = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      if (editing.id) {
        await updateAdminProductApi(editing.id, editing)
        showToast('Product SKU updated.', 'success')
      } else {
        await createAdminProductApi(editing)
        showToast('New product added to MongoDB inventory.', 'success')
      }
      setEditing(null)
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save product.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleBulk = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await runAdminBulkActionApi({
        section: 'inventory',
        action: bulkAction,
        ids: selected,
        units: Number(bulkUnits),
        reason: bulkReason.trim(),
      })
      showToast(`Updated ${res.modified} SKUs.`, 'success')
      setBulkModal(false)
      setBulkReason('')
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Bulk update failed.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const exportCsv = () => {
    downloadCsvFile(
      'earlystage-inventory.csv',
      ['Brand', 'Title', 'SKU', 'Category', 'Price (INR)', 'Stock', 'State', 'Status', 'Featured'],
      data.items.map((p) => [p.brand, p.title, p.sku, p.category, p.price, p.stock, p.stockState, p.status, p.featured ? 'Yes' : 'No'])
    )
  }

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Product Inventory</h1>
          <p>Manage SKUs, stock levels, pricing, digital flags, featured placement, and bulk updates.</p>
        </div>
        <div className="ap-actions">
          {selected.length > 0 && (
            <button type="button" className="ap-btn" onClick={() => setBulkModal(true)}>
              <Layers size={15} /> Bulk update ({selected.length})
            </button>
          )}
          <button type="button" className="ap-btn" onClick={exportCsv} disabled={!data.items.length}>
            <Download size={15} /> Export CSV
          </button>
          <button
            type="button"
            className="ap-btn ap-btn-primary"
            onClick={() =>
              setEditing({
                id: null,
                brand: '',
                title: '',
                city: '',
                category: data.categories[0] || 'Food & drink',
                sku: '',
                price: 499,
                stock: 25,
                story: '',
                photo: '',
                featured: false,
                digital: false,
                status: 'Pending',
                reason: '',
              })
            }
          >
            <Plus size={15} /> Add product
          </button>
        </div>
      </div>

      <section className="ap-metrics-grid">
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph blue"><Box size={16} /></span>Total SKUs</span>
          <strong className="ap-metric-val">{data.summary.skus}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph green"><Package size={16} /></span>Units on hand</span>
          <strong className="ap-metric-val">{Number(data.summary.units).toLocaleString('en-IN')}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph gold"><TriangleAlert size={16} /></span>Low stock (≤{data.summary.threshold})</span>
          <strong className="ap-metric-val">{data.summary.lowStock}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph red"><OctagonAlert size={16} /></span>Sold out</span>
          <strong className="ap-metric-val">{data.summary.soldOut}</strong>
        </div>
      </section>

      <section className="ap-card">
        <div className="ap-card-head">
          <div className="ap-tabs" style={{ marginBottom: 0 }}>
            {STOCK_TABS.map((s) => (
              <button key={s} type="button" className={`ap-tab ${stateFilter === s ? 'active' : ''}`} onClick={() => setStateFilter(s)}>
                {s}
              </button>
            ))}
          </div>
          <div className="ap-field" style={{ minWidth: 220 }}>
            <input type="search" placeholder="Search brand, SKU, title…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th style={{ width: 32 }}>
                  <input type="checkbox" checked={data.items.length > 0 && selected.length === data.items.length} onChange={toggleAll} aria-label="Select all" />
                </th>
                <th>Brand &amp; product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p.id}>
                  <td>
                    <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleOne(p.id)} aria-label={`Select ${p.brand}`} />
                  </td>
                  <td>
                    <div className="ap-row-item">
                      {p.photo ? <img src={p.photo} alt="" className="ap-row-thumb" /> : <span className="ap-glyph blue"><Box size={15} /></span>}
                      <div>
                        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          {p.brand} {p.featured && <Star size={12} fill="#eab308" color="#eab308" />}
                        </strong>
                        <div style={{ fontSize: 12, color: 'var(--ap-muted)' }}>{p.title} · {p.status}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{p.sku}</td>
                  <td><strong>{p.stock}</strong></td>
                  <td><strong>{formatMoney(p.price)}</strong></td>
                  <td>
                    <span className={`ap-pill ${p.stockState === 'In stock' ? 'green' : p.stockState === 'Low stock' ? 'gold' : 'red'}`}>
                      {p.stockState}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="ap-btn ap-btn-sm" onClick={() => setEditing({ ...p, reason: '' })}>
                      <Pencil size={13} /> Edit
                    </button>
                  </td>
                </tr>
              ))}
              {!data.items.length && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--ap-muted)', padding: 28 }}>
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {editing && (
        <div className="ap-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Product editor">
            <div className="ap-modal-head">
              <h2>{editing.id ? `Edit ${editing.brand}` : 'Add new product SKU'}</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setEditing(null)} aria-label="Close"><X size={16} /></button>
            </div>
            <form className="ap-form" onSubmit={handleSave}>
              {!editing.id && (
                <div className="ap-dual">
                  <div className="ap-field">
                    <label>Brand name</label>
                    <input required value={editing.brand} onChange={(e) => setEditing((p) => ({ ...p, brand: e.target.value }))} />
                  </div>
                  <div className="ap-field">
                    <label>City</label>
                    <input required value={editing.city} onChange={(e) => setEditing((p) => ({ ...p, city: e.target.value }))} />
                  </div>
                </div>
              )}
              <div className="ap-field">
                <label>Product title</label>
                <input required value={editing.title} onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>SKU</label>
                  <input value={editing.sku || ''} placeholder="Auto-generated if blank" onChange={(e) => setEditing((p) => ({ ...p, sku: e.target.value }))} />
                </div>
                <div className="ap-field">
                  <label>Status</label>
                  <select value={editing.status} onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}>
                    {['Pending', 'Eligible', 'Live', 'Declined', 'Archived'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>Unit price (₹)</label>
                  <input type="number" min={1} required value={editing.price} onChange={(e) => setEditing((p) => ({ ...p, price: Number(e.target.value) }))} />
                </div>
                <div className="ap-field">
                  <label>Stock on hand</label>
                  <input type="number" min={0} required value={editing.stock} onChange={(e) => setEditing((p) => ({ ...p, stock: Number(e.target.value) }))} />
                </div>
              </div>
              {!editing.id && (
                <div className="ap-field">
                  <label>Category</label>
                  <select value={editing.category} onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}>
                    {data.categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              )}
              <div className="ap-field">
                <label>Description</label>
                <textarea rows={3} minLength={10} required value={editing.story || ''} onChange={(e) => setEditing((p) => ({ ...p, story: e.target.value }))} />
              </div>
              <label className="ap-toggle-row">
                <strong>Feature at top of storefront</strong>
                <span className="ap-switch">
                  <input type="checkbox" checked={Boolean(editing.featured)} onChange={(e) => setEditing((p) => ({ ...p, featured: e.target.checked }))} />
                  <i />
                </span>
              </label>
              <label className="ap-toggle-row">
                <strong>Digital item or service</strong>
                <span className="ap-switch">
                  <input type="checkbox" checked={Boolean(editing.digital)} onChange={(e) => setEditing((p) => ({ ...p, digital: e.target.checked }))} />
                  <i />
                </span>
              </label>
              <div className="ap-field">
                <label>Audit reason</label>
                <input placeholder="e.g. Stock replenishment verified" value={editing.reason || ''} onChange={(e) => setEditing((p) => ({ ...p, reason: e.target.value }))} />
              </div>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={busy}>Save product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {bulkModal && (
        <div className="ap-modal-backdrop" onClick={() => setBulkModal(false)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Bulk inventory update">
            <div className="ap-modal-head">
              <h2>Bulk update ({selected.length} selected)</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setBulkModal(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <form className="ap-form" onSubmit={handleBulk}>
              <div className="ap-field">
                <label>Action</label>
                <select value={bulkAction} onChange={(e) => setBulkAction(e.target.value)}>
                  <option value="Increase stock">Increase stock</option>
                  <option value="Set stock">Set stock</option>
                  <option value="Feature">Feature</option>
                  <option value="Unfeature">Unfeature</option>
                </select>
              </div>
              {['Increase stock', 'Set stock'].includes(bulkAction) && (
                <div className="ap-field">
                  <label>Units</label>
                  <input type="number" min={0} required value={bulkUnits} onChange={(e) => setBulkUnits(e.target.value)} />
                </div>
              )}
              <div className="ap-field">
                <label>Reason (logged to DPDP audit log)</label>
                <input required minLength={5} value={bulkReason} placeholder="e.g. Q1 batch restock" onChange={(e) => setBulkReason(e.target.value)} />
              </div>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setBulkModal(false)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={busy}>Apply to {selected.length} SKUs</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
