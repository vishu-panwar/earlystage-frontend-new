import { Image, Trash2, UploadCloud, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  deleteAdminMediaApi,
  fetchAdminMediaApi,
  fetchAdminSiteApi,
  saveAdminSiteDraftApi,
  uploadAdminMediaApi,
} from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'

async function compressImageToDataUrl(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/webp', 0.84)
}

export function AdminMediaPage() {
  const { showToast } = useMarketplace()
  const [data, setData] = useState({ assets: [], curated: [] })
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    fetchAdminMediaApi()
      .then((res) => setData(res))
      .catch(() => showToast('Could not load Media Library.', 'error'))
  }, [showToast])

  useEffect(() => {
    load()
  }, [load])

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 4_000_000) {
      showToast('Select a JPG, PNG, or WebP image under 4 MB.', 'error')
      return
    }
    setBusy(true)
    try {
      const dataUrl = await compressImageToDataUrl(file)
      await uploadAdminMediaApi(title.trim(), dataUrl)
      setTitle('')
      setFile(null)
      setModalOpen(false)
      showToast('Image uploaded securely to Media Library.', 'success')
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Upload failed.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleSetHero = async (url) => {
    setBusy(true)
    try {
      const site = await fetchAdminSiteApi()
      await saveAdminSiteDraftApi({ ...site.draft, hero: url })
      showToast('Hero image updated in Website Studio draft.', 'success')
      load()
    } catch {
      showToast('Could not update hero image.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id) => {
    setBusy(true)
    try {
      await deleteAdminMediaApi(id)
      showToast('Asset deleted.', 'info')
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not delete asset.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const allItems = [
    ...(data.assets || []).map((a) => ({ ...a, removable: true })),
    ...(data.curated || []).map((c) => ({ ...c, removable: false })),
  ]

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Media Library</h1>
          <p>Upload validated JPG, PNG, or WebP images (SVG blocked for security) and set them as your storefront hero.</p>
        </div>
        <button type="button" className="ap-btn ap-btn-primary" onClick={() => setModalOpen(true)}>
          <UploadCloud size={15} /> Upload image
        </button>
      </div>

      <section className="ap-card">
        <div className="ap-card-head">
          <h2><Image size={17} color="var(--ap-blue)" /> Image collection ({allItems.length})</h2>
        </div>
        <div className="ap-asset-grid">
          {allItems.map((item) => (
            <div key={item.id || item.url} className="ap-asset-card">
              <img src={item.url} alt={item.title} loading="lazy" />
              <div className="ap-asset-body">
                <b>{item.title}</b>
                {item.sizeBytes && (
                  <small style={{ color: 'var(--ap-muted)' }}>{Math.round(item.sizeBytes / 1024)} KB · {item.mimeType}</small>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <button
                    type="button"
                    className="ap-btn ap-btn-sm"
                    disabled={busy}
                    onClick={() => handleSetHero(item.url)}
                  >
                    Set as hero
                  </button>
                  {item.removable && (
                    <button
                      type="button"
                      className="ap-btn ap-btn-sm ap-btn-danger"
                      disabled={busy || item.inUse}
                      title={item.inUse ? 'In use as hero' : 'Delete upload'}
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {modalOpen && (
        <div className="ap-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Upload image">
            <div className="ap-modal-head">
              <h2>Upload media asset</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setModalOpen(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <form className="ap-form" onSubmit={handleUpload}>
              <div className="ap-field">
                <label>Image title</label>
                <input value={title} maxLength={80} required placeholder="e.g. Festive Campaign Hero" onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="ap-field">
                <label>File (JPG, PNG, WebP · max 4 MB)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={busy}>
                  <UploadCloud size={15} /> {busy ? 'Uploading…' : 'Upload securely'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
