import {
  ArrowUp,
  BookOpen,
  Briefcase,
  CircleHelp,
  FileText,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createAdminServiceApi,
  deleteAdminServiceApi,
  fetchAdminSiteApi,
  publishAdminSiteApi,
  saveAdminSiteDraftApi,
  updateAdminServiceApi,
} from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'

const TABS = [
  { id: 'pages', label: 'Pages', Icon: FileText },
  { id: 'faq', label: 'FAQs', Icon: CircleHelp },
  { id: 'services', label: 'Services', Icon: Briefcase },
  { id: 'lessons', label: 'Course', Icon: BookOpen },
]

export function AdminContentPage() {
  const { showToast } = useMarketplace()
  const [tab, setTab] = useState('pages')
  const [siteState, setSiteState] = useState(null)
  const [draft, setDraft] = useState(null)
  const [editing, setEditing] = useState(null) // { key, id, title, text, visible }
  const [svcEdit, setSvcEdit] = useState(null) // { id, title, category, description, image, active }
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    fetchAdminSiteApi()
      .then((res) => {
        setSiteState(res)
        setDraft(res.draft)
      })
      .catch(() => showToast('Could not load content manager.', 'error'))
  }, [showToast])

  useEffect(() => {
    load()
  }, [load])

  const persistDraft = async (nextDraft, message = 'Saved to draft.') => {
    setSaving(true)
    try {
      const res = await saveAdminSiteDraftApi(nextDraft)
      setDraft(res.draft)
      setSiteState((prev) => ({ ...prev, draft: res.draft }))
      showToast(message, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save draft.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const publishNow = async () => {
    setSaving(true)
    try {
      await saveAdminSiteDraftApi(draft)
      const res = await publishAdminSiteApi(`Updated ${tab} content`)
      setSiteState((prev) => ({ ...prev, ...res }))
      setDraft(res.draft)
      showToast(`Published Website v${res.version}.`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Publish failed.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (!draft || !siteState) return <div className="ap-card">Loading Pages &amp; Content…</div>

  const items = draft[tab] || []

  const moveUp = (idx) => {
    if (idx <= 0) return
    const next = [...items]
    const [item] = next.splice(idx, 1)
    next.splice(idx - 1, 0, item)
    persistDraft({ ...draft, [tab]: next }, 'Order updated in draft.')
  }

  const removeItem = (id) => {
    const next = items.filter((x) => x.id !== id)
    persistDraft({ ...draft, [tab]: next }, 'Item removed from draft.')
  }

  const saveEdit = async (e) => {
    e.preventDefault()
    if (!editing.title.trim()) return
    const next = [...items]
    if (editing.id === 'new') {
      next.push({
        id: `${tab}-${Date.now().toString(36)}`,
        title: editing.title.trim(),
        text: editing.text.trim(),
        visible: editing.visible !== false,
      })
    } else {
      const idx = next.findIndex((x) => x.id === editing.id)
      if (idx >= 0) {
        next[idx] = {
          ...next[idx],
          title: editing.title.trim(),
          text: editing.text.trim(),
          visible: editing.visible !== false,
        }
      }
    }
    await persistDraft({ ...draft, [tab]: next })
    setEditing(null)
  }

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Pages &amp; Content</h1>
          <p>Manage storefront FAQs, public page summaries, startup course lessons, and live service cards.</p>
        </div>
        <button type="button" className="ap-btn ap-btn-primary" onClick={publishNow} disabled={saving}>
          <UploadCloud size={15} /> Publish changes
        </button>
      </div>

      <div className="ap-tabs">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`ap-tab ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {tab === 'services' ? (
        <section className="ap-card">
          <div className="ap-card-head">
            <h2>Live founder services ({siteState.services?.length || 0})</h2>
            <div className="ap-actions">
              <Link to="/admin/services" className="ap-btn ap-btn-sm">Manage enquiries</Link>
              <button
                type="button"
                className="ap-btn ap-btn-sm ap-btn-primary"
                onClick={() =>
                  setSvcEdit({
                    id: 'new',
                    title: '',
                    category: 'development',
                    description: '',
                    image: '/services/web.webp',
                    active: true,
                  })
                }
              >
                <Plus size={14} /> Add service
              </button>
            </div>
          </div>
          <div className="ap-need-list">
            {(siteState.services || []).map((s) => (
              <div key={s.id} className="ap-need-item" style={{ flexWrap: 'wrap' }}>
                <img src={s.image} alt="" className="ap-row-thumb" />
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>{s.title}</strong>
                  <div style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                    {s.category} · {s.description}
                  </div>
                </div>
                <span className={`ap-pill ${s.active ? 'green' : ''}`}>{s.active ? 'Active' : 'Hidden'}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="ap-btn ap-btn-sm"
                    onClick={async () => {
                      setSaving(true)
                      try {
                        await updateAdminServiceApi(s.id, { active: !s.active })
                        showToast(`${s.title} ${s.active ? 'hidden' : 'activated'}.`, 'info')
                        load()
                      } finally {
                        setSaving(false)
                      }
                    }}
                  >
                    {s.active ? 'Hide' : 'Enable'}
                  </button>
                  <button type="button" className="ap-btn ap-btn-sm" onClick={() => setSvcEdit({ ...s })}>
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="ap-btn ap-btn-sm ap-btn-danger"
                    aria-label="Delete service"
                    onClick={async () => {
                      setSaving(true)
                      try {
                        await deleteAdminServiceApi(s.id)
                        showToast('Service deleted.', 'info')
                        load()
                      } catch (err) {
                        showToast(err.response?.data?.error || 'Could not delete service.', 'error')
                      } finally {
                        setSaving(false)
                      }
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          <section className="ap-card">
            <div className="ap-card-head">
              <h2>
                {TABS.find((t) => t.id === tab)?.label} ({items.length})
              </h2>
              <button
                type="button"
                className="ap-btn ap-btn-sm ap-btn-primary"
                onClick={() => setEditing({ id: 'new', title: '', text: '', visible: true })}
              >
                <Plus size={14} /> Add item
              </button>
            </div>
            <div className="ap-need-list">
              {items.map((item, idx) => (
                <div key={item.id} className="ap-need-item" style={{ flexWrap: 'wrap' }}>
                  <span className="ap-glyph blue" style={{ fontWeight: 780 }}>{idx + 1}</span>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <strong>{item.title}</strong>
                    <div style={{ fontSize: 12.5, color: 'var(--ap-muted)' }}>{item.text}</div>
                  </div>
                  <span className={`ap-pill ${item.visible !== false ? 'green' : ''}`}>
                    {item.visible !== false ? 'Visible' : 'Hidden'}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {idx > 0 && (
                      <button type="button" className="ap-btn ap-btn-sm" onClick={() => moveUp(idx)} aria-label="Move up">
                        <ArrowUp size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="ap-btn ap-btn-sm"
                      onClick={() => setEditing({ ...item })}
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      className="ap-btn ap-btn-sm ap-btn-danger"
                      onClick={() => removeItem(item.id)}
                      aria-label="Delete item"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
              {items.length === 0 && <p style={{ color: 'var(--ap-muted)' }}>No items yet. Click Add item to create one.</p>}
            </div>
          </section>

          {tab === 'lessons' && (
            <section className="ap-card">
              <div className="ap-card-head">
                <h2>Course introduction</h2>
              </div>
              <div className="ap-form">
                <div className="ap-field">
                  <label>Course title</label>
                  <input
                    value={draft.courseTitle || ''}
                    onChange={(e) => setDraft((prev) => ({ ...prev, courseTitle: e.target.value }))}
                  />
                </div>
                <div className="ap-field">
                  <label>Overview</label>
                  <textarea
                    rows={3}
                    value={draft.courseIntro || ''}
                    onChange={(e) => setDraft((prev) => ({ ...prev, courseIntro: e.target.value }))}
                  />
                </div>
                <div>
                  <button type="button" className="ap-btn ap-btn-primary" disabled={saving} onClick={() => persistDraft(draft)}>
                    Save intro to draft
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      {svcEdit && (
        <div className="ap-modal-backdrop" onClick={() => setSvcEdit(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Service editor">
            <div className="ap-modal-head">
              <h2>{svcEdit.id === 'new' ? 'Add founder service' : 'Edit founder service'}</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setSvcEdit(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <form
              className="ap-form"
              onSubmit={async (e) => {
                e.preventDefault()
                setSaving(true)
                try {
                  if (svcEdit.id === 'new') {
                    await createAdminServiceApi(svcEdit)
                    showToast('Service created and live in MongoDB.', 'success')
                  } else {
                    await updateAdminServiceApi(svcEdit.id, svcEdit)
                    showToast('Service updated.', 'success')
                  }
                  setSvcEdit(null)
                  load()
                } catch (err) {
                  showToast(err.response?.data?.error || 'Could not save service.', 'error')
                } finally {
                  setSaving(false)
                }
              }}
            >
              <div className="ap-field">
                <label>Service title</label>
                <input required minLength={3} maxLength={100} value={svcEdit.title} onChange={(e) => setSvcEdit((p) => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>Category</label>
                  <select value={svcEdit.category} onChange={(e) => setSvcEdit((p) => ({ ...p, category: e.target.value }))}>
                    {['development', 'automation', 'registration', 'legal', 'branding', 'commerce'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="ap-field">
                  <label>Image URL</label>
                  <input value={svcEdit.image || ''} placeholder="/services/web.webp" onChange={(e) => setSvcEdit((p) => ({ ...p, image: e.target.value }))} />
                </div>
              </div>
              <div className="ap-field">
                <label>Description</label>
                <textarea rows={3} required minLength={10} maxLength={300} value={svcEdit.description} onChange={(e) => setSvcEdit((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <label className="ap-toggle-row">
                <strong>Active on public Services page</strong>
                <span className="ap-switch">
                  <input type="checkbox" checked={svcEdit.active !== false} onChange={(e) => setSvcEdit((p) => ({ ...p, active: e.target.checked }))} />
                  <i />
                </span>
              </label>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setSvcEdit(null)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={saving}>Save service</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <div className="ap-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Edit content item">
            <div className="ap-modal-head">
              <h2>{editing.id === 'new' ? 'Add' : 'Edit'} {tab === 'faq' ? 'FAQ' : 'item'}</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <form className="ap-form" onSubmit={saveEdit}>
              <div className="ap-field">
                <label>{tab === 'faq' ? 'Question' : 'Title'}</label>
                <input
                  value={editing.title}
                  maxLength={120}
                  required
                  onChange={(e) => setEditing((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="ap-field">
                <label>{tab === 'faq' ? 'Answer' : 'Body text'}</label>
                <textarea
                  rows={4}
                  value={editing.text}
                  maxLength={800}
                  required
                  onChange={(e) => setEditing((prev) => ({ ...prev, text: e.target.value }))}
                />
              </div>
              <label className="ap-toggle-row">
                <strong>Visible on website</strong>
                <span className="ap-switch">
                  <input
                    type="checkbox"
                    checked={editing.visible !== false}
                    onChange={(e) => setEditing((prev) => ({ ...prev, visible: e.target.checked }))}
                  />
                  <i />
                </span>
              </label>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={saving}>Save to draft</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
