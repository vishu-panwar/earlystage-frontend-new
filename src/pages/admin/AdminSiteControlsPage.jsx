import { Check, SlidersHorizontal } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchAdminSiteApi, saveAdminSiteRulesApi } from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'

const SWITCHES = [
  ['checkoutEnabled', 'Customer checkout', 'Allow customers to place orders from the cart'],
  ['leadsEnabled', 'Founder lead inquiries', 'Accept product questions and early-interest requests'],
  ['submissionsEnabled', 'New brand submissions', 'Let brands submit launches into the moderation queue'],
  ['courseEnabled', 'Startup course applications', 'Accept enrolments and incubation enquiries'],
  ['quotesEnabled', 'Service quotes', 'Allow brands to request EarlyStage growth service quotes'],
  ['returnsEnabled', 'Returns & refunds desk', 'Enable return claim workflows for delivered orders'],
  ['maintenanceMode', 'Maintenance mode', 'Display a maintenance notice across the public storefront'],
]

export function AdminSiteControlsPage() {
  const { showToast } = useMarketplace()
  const [rules, setRules] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchAdminSiteApi()
      .then((res) => setRules(res.rules))
      .catch(() => showToast('Could not load site controls.', 'error'))
  }, [showToast])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await saveAdminSiteRulesApi(rules)
      setRules(res.rules)
      showToast('Site controls saved to MongoDB.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save controls.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (!rules) return <div className="ap-card">Loading Site Controls…</div>

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Site Controls</h1>
          <p>Toggle operational switches, shipping fee defaults, low-stock alerts, and maintenance mode.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="ap-grid-2">
        <section className="ap-card">
          <div className="ap-card-head">
            <h2><SlidersHorizontal size={17} color="var(--ap-blue)" /> Storefront switches</h2>
          </div>
          {SWITCHES.map(([key, title, desc]) => (
            <label key={key} className="ap-toggle-row">
              <span>
                <strong>{title}</strong>
                <small>{desc}</small>
              </span>
              <span className="ap-switch">
                <input
                  type="checkbox"
                  checked={Boolean(rules[key])}
                  onChange={(e) => setRules((prev) => ({ ...prev, [key]: e.target.checked }))}
                />
                <i />
              </span>
            </label>
          ))}
        </section>

        <section className="ap-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="ap-card-head" style={{ marginBottom: 0 }}>
            <h2>Thresholds &amp; shipping defaults</h2>
          </div>
          <div className="ap-field">
            <label>Default shipping fee (₹)</label>
            <input
              type="number"
              min={0}
              max={10000}
              value={rules.shippingFee ?? 0}
              onChange={(e) => setRules((prev) => ({ ...prev, shippingFee: Number(e.target.value) }))}
            />
          </div>
          <div className="ap-field">
            <label>Free shipping above (₹)</label>
            <input
              type="number"
              min={0}
              max={1000000}
              value={rules.freeShippingOver ?? 999}
              onChange={(e) => setRules((prev) => ({ ...prev, freeShippingOver: Number(e.target.value) }))}
            />
          </div>
          <div className="ap-field">
            <label>Low-stock warning threshold (units)</label>
            <input
              type="number"
              min={1}
              max={500}
              value={rules.lowStockThreshold ?? 5}
              onChange={(e) => setRules((prev) => ({ ...prev, lowStockThreshold: Number(e.target.value) }))}
            />
          </div>
          <div style={{ marginTop: 'auto', paddingTop: 10 }}>
            <button type="submit" className="ap-btn ap-btn-primary" disabled={saving}>
              <Check size={15} /> {saving ? 'Saving…' : 'Save site controls'}
            </button>
          </div>
        </section>
      </form>
    </div>
  )
}
