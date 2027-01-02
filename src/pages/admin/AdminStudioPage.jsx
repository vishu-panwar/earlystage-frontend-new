import {
  ArrowDown,
  ArrowUp,
  Contact,
  Eye,
  FileCheck2,
  Globe,
  History,
  House,
  Menu,
  RotateCcw,
  Undo2,
  UploadCloud,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  discardAdminSiteDraftApi,
  fetchAdminSiteApi,
  publishAdminSiteApi,
  restoreAdminSiteVersionApi,
  saveAdminSiteDraftApi,
} from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'

const STUDIO_TABS = [
  { id: 'homepage', label: 'Homepage', Icon: House },
  { id: 'navigation', label: 'Navigation', Icon: Menu },
  { id: 'identity', label: 'Brand & SEO', Icon: Globe },
  { id: 'contacts', label: 'Contact details', Icon: Contact },
  { id: 'versions', label: 'Version history', Icon: History },
]

export function AdminStudioPage() {
  const { showToast } = useMarketplace()
  const [tab, setTab] = useState('homepage')
  const [state, setState] = useState(null)
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [publishModal, setPublishModal] = useState(false)
  const [releaseNote, setReleaseNote] = useState('')

  const load = useCallback(() => {
    fetchAdminSiteApi()
      .then((res) => {
        setState(res)
        setDraft(res.draft)
      })
      .catch(() => showToast('Could not load Website Studio settings.', 'error'))
  }, [showToast])

  useEffect(() => {
    load()
  }, [load])

  const hasChanges =
    state && draft && JSON.stringify(draft) !== JSON.stringify(state.published)

  const patch = (key, val) => setDraft((prev) => ({ ...prev, [key]: val }))

  const moveSection = (idx, dir) => {
    setDraft((prev) => {
      const next = [...(prev.sections || [])]
      const target = idx + dir
      if (target < 0 || target >= next.length) return prev
      const [item] = next.splice(idx, 1)
      next.splice(target, 0, item)
      return { ...prev, sections: next }
    })
  }

  const updateSection = (idx, field, val) => {
    setDraft((prev) => {
      const next = [...(prev.sections || [])]
      next[idx] = { ...next[idx], [field]: val }
      return { ...prev, sections: next }
    })
  }

  const handleSaveDraft = async (e) => {
    e?.preventDefault()
    setSaving(true)
    try {
      const res = await saveAdminSiteDraftApi(draft)
      setState((prev) => ({ ...prev, draft: res.draft }))
      setDraft(res.draft)
      showToast('Draft saved to MongoDB.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save draft.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveAdminSiteDraftApi(draft)
      const res = await publishAdminSiteApi(releaseNote.trim() || 'Published storefront update')
      setState((prev) => ({ ...prev, ...res }))
      setDraft(res.draft)
      setReleaseNote('')
      setPublishModal(false)
      showToast(`Published Website v${res.version}.`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not publish changes.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDiscard = async () => {
    setSaving(true)
    try {
      const res = await discardAdminSiteDraftApi()
      setState((prev) => ({ ...prev, draft: res.draft }))
      setDraft(res.draft)
      showToast('Draft reverted to published version.', 'info')
    } finally {
      setSaving(false)
    }
  }

  const handleRestore = async (ver) => {
    setSaving(true)
    try {
      const res = await restoreAdminSiteVersionApi(ver)
      setState((prev) => ({ ...prev, draft: res.draft }))
      setDraft(res.draft)
      setTab('homepage')
      showToast(`Restored v${ver} into draft. Review and publish when ready.`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not restore version.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (!draft || !state) {
    return <div className="ap-card">Loading Website Studio…</div>
  }

  const themes = state.themes || { 'Royal Blue': '#205bef' }
  const accentHex = themes[draft.theme] || '#205bef'

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Website Studio</h1>
          <p>Edit storefront copy, announcement banner, navigation, SEO, legal contacts, and recover past versions.</p>
        </div>
        <div className="ap-actions">
          <Link to="/" target="_blank" rel="noopener noreferrer" className="ap-btn">
            <Eye size={15} aria-hidden="true" /> Open live site
          </Link>
          <button type="button" className="ap-btn ap-btn-primary" onClick={() => setPublishModal(true)} disabled={saving}>
            <UploadCloud size={15} aria-hidden="true" /> Publish changes
          </button>
        </div>
      </div>

      <div className="ap-tabs" role="tablist">
        {STUDIO_TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`ap-tab ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={14} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 16, fontSize: 13 }}>
        <span className={`ap-pill ${hasChanges ? 'gold' : 'green'}`}>
          {hasChanges ? 'Unpublished draft changes' : 'Up to date'}
        </span>
        <span style={{ color: 'var(--ap-muted)' }}>
          Version {state.version} · Published{' '}
          {state.publishedAt ? new Date(state.publishedAt).toLocaleString('en-IN') : '—'}
        </span>
        {hasChanges && (
          <button type="button" className="ap-btn ap-btn-sm" onClick={handleDiscard} disabled={saving}>
            <Undo2 size={13} /> Discard draft
          </button>
        )}
      </div>

      {tab === 'versions' ? (
        <section className="ap-card">
          <div className="ap-card-head">
            <h2>Published versions (last 10 saved)</h2>
          </div>
          <div className="ap-need-list">
            <div className="ap-need-item">
              <div style={{ flex: 1 }}>
                <strong>Version {state.version} · {state.published?.title}</strong>
                <div style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                  Current live release · {state.publishedAt ? new Date(state.publishedAt).toLocaleString('en-IN') : '—'}
                </div>
              </div>
              <span className="ap-pill green">Published</span>
            </div>
            {(state.history || []).map((v) => (
              <div key={`${v.version}-${v.at}`} className="ap-need-item" style={{ flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>Version {v.version} · {v.data?.title || 'Snapshot'}</strong>
                  <div style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                    {new Date(v.at).toLocaleString('en-IN')} · {v.note} · by {v.by || 'Admin'}
                  </div>
                </div>
                <button type="button" className="ap-btn ap-btn-sm" disabled={saving} onClick={() => handleRestore(v.version)}>
                  <RotateCcw size={13} /> Restore as draft
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="ap-studio-grid">
          <section className="ap-card">
            <div className="ap-card-head">
              <h2>{STUDIO_TABS.find((t) => t.id === tab)?.label} settings</h2>
            </div>
            <form className="ap-form" onSubmit={handleSaveDraft}>
              {tab === 'homepage' && (
                <>
                  <div className="ap-field">
                    <label>Eyebrow text</label>
                    <input value={draft.eyebrow || ''} maxLength={48} onChange={(e) => patch('eyebrow', e.target.value)} />
                  </div>
                  <div className="ap-field">
                    <label>Hero headline</label>
                    <input value={draft.title || ''} maxLength={110} onChange={(e) => patch('title', e.target.value)} required />
                  </div>
                  <div className="ap-field">
                    <label>Description</label>
                    <textarea rows={3} value={draft.body || ''} maxLength={360} onChange={(e) => patch('body', e.target.value)} required />
                  </div>
                  <div className="ap-dual">
                    <div className="ap-field">
                      <label>CTA button label</label>
                      <input value={draft.cta || ''} maxLength={32} onChange={(e) => patch('cta', e.target.value)} />
                    </div>
                    <div className="ap-field">
                      <label>Hero image URL</label>
                      <input value={draft.hero || ''} placeholder="/hero.webp" onChange={(e) => patch('hero', e.target.value)} />
                    </div>
                  </div>
                  <label className="ap-toggle-row">
                    <span>
                      <strong>Show announcement banner</strong>
                      <small>Displays a thin top ribbon across the storefront</small>
                    </span>
                    <span className="ap-switch">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.showNotice)}
                        onChange={(e) => patch('showNotice', e.target.checked)}
                      />
                      <i />
                    </span>
                  </label>
                  <div className="ap-field">
                    <label>Announcement text</label>
                    <input value={draft.notice || ''} maxLength={140} onChange={(e) => patch('notice', e.target.value)} />
                  </div>
                </>
              )}

              {tab === 'navigation' && (
                <div style={{ display: 'grid', gap: 10 }}>
                  {(draft.sections || []).map((s, i) => (
                    <div key={s.key || i} style={{ border: '1px solid var(--ap-line)', borderRadius: 12, padding: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <strong>{s.name}</strong>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="ap-btn ap-btn-sm" disabled={i === 0} onClick={() => moveSection(i, -1)} aria-label="Move up">
                            <ArrowUp size={13} />
                          </button>
                          <button type="button" className="ap-btn ap-btn-sm" disabled={i === draft.sections.length - 1} onClick={() => moveSection(i, 1)} aria-label="Move down">
                            <ArrowDown size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="ap-dual">
                        <div className="ap-field">
                          <label>Link label</label>
                          <input value={s.label || ''} maxLength={24} onChange={(e) => updateSection(i, 'label', e.target.value)} />
                        </div>
                        <label className="ap-toggle-row" style={{ borderBottom: 0, alignSelf: 'end', paddingBottom: 6 }}>
                          <strong>Visible</strong>
                          <span className="ap-switch">
                            <input
                              type="checkbox"
                              checked={s.visible !== false}
                              onChange={(e) => updateSection(i, 'visible', e.target.checked)}
                            />
                            <i />
                          </span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'identity' && (
                <>
                  <div className="ap-dual">
                    <div className="ap-field">
                      <label>Site name</label>
                      <input value={draft.brand || ''} maxLength={48} onChange={(e) => patch('brand', e.target.value)} />
                    </div>
                    <div className="ap-field">
                      <label>Accent colour</label>
                      <select value={draft.theme || 'Royal Blue'} onChange={(e) => patch('theme', e.target.value)}>
                        {Object.keys(themes).map((name) => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="ap-field">
                    <label>Browser title (SEO)</label>
                    <input value={draft.seo || ''} maxLength={90} onChange={(e) => patch('seo', e.target.value)} />
                  </div>
                  <div className="ap-field">
                    <label>Meta description</label>
                    <textarea rows={3} value={draft.description || ''} maxLength={260} onChange={(e) => patch('description', e.target.value)} />
                  </div>
                  <div className="ap-field">
                    <label>Footer tagline</label>
                    <input value={draft.footer || ''} maxLength={200} onChange={(e) => patch('footer', e.target.value)} />
                  </div>
                </>
              )}

              {tab === 'contacts' && (
                <>
                  <div className="ap-dual">
                    <div className="ap-field">
                      <label>Registered company</label>
                      <input value={draft.company || ''} onChange={(e) => patch('company', e.target.value)} />
                    </div>
                    <div className="ap-field">
                      <label>Support email</label>
                      <input type="email" value={draft.support || ''} onChange={(e) => patch('support', e.target.value)} />
                    </div>
                  </div>
                  <div className="ap-dual">
                    <div className="ap-field">
                      <label>Grievance Officer</label>
                      <input value={draft.officer || ''} onChange={(e) => patch('officer', e.target.value)} />
                    </div>
                    <div className="ap-field">
                      <label>Grievance email</label>
                      <input type="email" value={draft.email || ''} onChange={(e) => patch('email', e.target.value)} />
                    </div>
                  </div>
                  <div className="ap-dual">
                    <div className="ap-field">
                      <label>Office hours</label>
                      <input value={draft.hours || ''} onChange={(e) => patch('hours', e.target.value)} />
                    </div>
                    <div className="ap-field">
                      <label>CIN</label>
                      <input value={draft.cin || ''} onChange={(e) => patch('cin', e.target.value)} />
                    </div>
                  </div>
                  <div className="ap-field">
                    <label>Registered office address</label>
                    <textarea rows={2} value={draft.office || ''} onChange={(e) => patch('office', e.target.value)} />
                  </div>
                </>
              )}

              <div style={{ paddingTop: 8, borderTop: '1px solid var(--ap-line)', display: 'flex', gap: 10 }}>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={saving}>
                  <FileCheck2 size={15} aria-hidden="true" /> Save draft
                </button>
              </div>
            </form>
          </section>

          <div style={{ display: 'grid', gap: 16 }}>
            <section className="ap-card">
              <div className="ap-card-head">
                <h3>Live preview</h3>
              </div>
              <div className="ap-mini-frame">
                <div className="ap-mini-nav">
                  <strong>
                    <img src="/logo.png" alt="" width="14" height="22" />
                    {draft.brand || 'EarlyStage.in'}
                  </strong>
                  {(draft.sections || [])
                    .filter((l) => l.visible !== false)
                    .slice(0, 4)
                    .map((l, idx) => (
                      <span key={idx}>{l.label}</span>
                    ))}
                </div>
                {draft.showNotice && draft.notice && (
                  <div className="ap-mini-banner" style={{ background: accentHex }}>
                    {draft.notice}
                  </div>
                )}
                <div
                  className="ap-mini-hero"
                  style={{ background: `linear-gradient(132deg, #0e1930, ${accentHex})` }}
                >
                  <div>
                    <small>{draft.eyebrow}</small>
                    <strong>{draft.title}</strong>
                    <p>{draft.body}</p>
                    <span>{draft.cta || 'Shop drops'} ↗</span>
                  </div>
                  <img src={draft.hero || '/hero.webp'} alt="Hero preview" />
                </div>
              </div>
            </section>

            <section className="ap-card">
              <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Quick links</h3>
              <div className="ap-actions">
                <Link to="/admin/content" className="ap-btn ap-btn-sm">Pages &amp; Content</Link>
                <Link to="/admin/media" className="ap-btn ap-btn-sm">Media Library</Link>
                <Link to="/admin/controls" className="ap-btn ap-btn-sm">Site Controls</Link>
              </div>
            </section>
          </div>
        </div>
      )}

      {publishModal && (
        <div className="ap-modal-backdrop" onClick={() => setPublishModal(false)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Publish website">
            <div className="ap-modal-head">
              <h2>Publish Website v{(state.version || 1) + 1}</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setPublishModal(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <p style={{ color: 'var(--ap-muted)', fontSize: 13.5, margin: 0 }}>
              The current live version (v{state.version}) will be saved into version history so you can restore it anytime.
            </p>
            <form className="ap-form" onSubmit={handlePublish}>
              <div className="ap-field">
                <label>Release note</label>
                <input
                  value={releaseNote}
                  maxLength={180}
                  placeholder="e.g. Updated festive hero banner and FAQ copy"
                  onChange={(e) => setReleaseNote(e.target.value)}
                  required
                />
              </div>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setPublishModal(false)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={saving}>
                  <UploadCloud size={15} /> Publish now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
