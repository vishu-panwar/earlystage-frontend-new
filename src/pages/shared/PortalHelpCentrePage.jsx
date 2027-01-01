import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ClipboardCopy,
  Download,
  Flag,
  Headset,
  History,
  Info,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SendHorizontal,
  ShieldCheck,
  Smartphone,
  Ticket,
  UploadCloud,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supportApi } from '../../api/supportApi'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../hooks/useMarketplace'
import '../../styles/portal-help.css'
import { downloadTextFile } from '../../utils/customerPortalHelpers'

const DIRECTORY = {
  entity: 'Gharbazaar Private Limited',
  cin: 'U68100UP2026PTC240523',
  office:
    'BP75, Bharampuri Colony, near Govt. ITI, Delhi Road, Saharanpur Kutchery, Saharanpur, Uttar Pradesh 247001, India',
  support: 'earlystage.in@gmail.com',
  hours: 'Mon–Fri · 10 am – 6 pm IST',
  grievance: {
    name: 'Vishu Panwar',
    email: 'vishupanwar00011@gmail.com',
    phone: '+91 81718 64219',
  },
}

const TOPICS = [
  { key: 'orders', name: 'Orders & delivery', desc: 'Shipping, returns & refunds', pic: '/contact/orders.webp' },
  { key: 'billing', name: 'Payments & tokens', desc: 'Billing, wallet & auction', pic: '/contact/wallet.webp' },
  { key: 'brands', name: 'Brand support', desc: 'Listings, launches & leads', pic: '/contact/shop.webp' },
  { key: 'account', name: 'Account & security', desc: 'Login, OTP & privacy', pic: '/contact/shield.png' },
]

const CATEGORIES = {
  orders: 'Orders & delivery',
  billing: 'Payments & tokens',
  brands: 'Brand support',
  account: 'Account & security',
  services: 'Services & quotes',
  course: 'Course & incubation',
  privacy: 'Privacy & data requests',
  report: 'Report a listing or fraud',
  contact: 'Partnerships & media',
  technical: 'Website or technical issue',
  feedback: 'Feedback & suggestions',
  other: 'Something else',
}

const REF_LABELS = {
  billing: 'Transaction or invoice ID',
  orders: 'Order ID',
  brands: 'Brand name or listing URL',
  services: 'Service request ID',
  report: 'Brand or listing URL',
  course: 'Enrolment ID',
}

const STATUS_FILTERS = ['All', 'Open', 'In review', 'Escalated', 'Closed']

const FAQS = {
  customer: [
    ['Where can I track my order and courier details?', 'Open My Orders in your Customer Portal and select any order to view its live status history and courier tracking ID once added by the brand.', 'orders'],
    ['How do cancellations, returns, and refunds work?', 'Check the selling brand’s return policy on their brand page. You can also raise an Orders & delivery ticket here with your Order ID if you need help.', 'orders'],
    ['Does EarlyStage charge any fee on orders?', 'No — EarlyStage charges ₹0 (0% commission) on direct-to-brand orders. Payments go straight to the brand’s payment link or UPI.', 'billing'],
    ['How do I ask a founder a question?', 'Open any drop card and choose “I’m interested”, or open My Requests to view replies from founders.', 'brands'],
    ['How can I export or delete my personal data?', 'Visit Settings → Privacy to export your data or submit a DPDP Act, 2023 request, or raise a Privacy ticket right here.', 'privacy'],
  ],
  brand: [
    ['How does the daily auction work?', 'Every day from 9 AM to 4 PM IST, the top 20 distinct moderator-cleared brands win a 60-day live showcase slot. Earlier bids win ties.', 'brands'],
    ['How do bidding tokens work?', '₹1 = 1 token. Raising a bid locks only the additional difference. Top 20 winners spend locked tokens at settlement; bids outside Top 20 are automatically released.', 'billing'],
    ['Does EarlyStage charge commission on sales?', 'No — 0% platform commission. Connect your own Razorpay/Cashfree/UPI link and India Post or courier API in Brand Profile.', 'billing'],
    ['Where can I check my service quote?', 'Open Service Requests in your Brand Portal to review quote amounts and timelines, or raise a Services ticket with the request ID.', 'services'],
    ['How is my permanent Brand Page different from a drop?', 'Your Brand Registry page (/brands/slug) stays live permanently even after a 60-day product showcase wraps up.', 'brands'],
  ],
}

function formatIST(ts) {
  if (!ts) return '—'
  return (
    new Date(ts).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }) + ' IST'
  )
}

function statusClass(status) {
  if (status === 'In review') return 'review'
  if (status === 'Escalated') return 'escalated'
  if (status === 'Closed') return 'closed'
  return 'open'
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      resolve({ name: file.name, url: String(reader.result || ''), size: file.size })
    reader.onerror = () => reject(new Error('Could not read file.'))
    reader.readAsDataURL(file)
  })
}

export function PortalHelpCentrePage({ portal = 'customer' }) {
  const { user } = useAuth()
  const { showToast } = useMarketplace()
  const defaultRole = portal === 'brand' ? 'Brand / Founder' : 'Customer'
  const fileInputRef = useRef(null)
  const formTsRef = useRef(0)

  const [tab, setTab] = useState('tickets') // 'tickets' | 'raise' | 'track' | 'faq'
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTicket, setActiveTicket] = useState(null)

  // Reply state
  const [replyText, setReplyText] = useState('')
  const [replying, setReplying] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Raise / grievance form state
  const [kind, setKind] = useState('support')
  const [category, setCategory] = useState(portal === 'brand' ? 'brands' : 'orders')
  const [refId, setRefId] = useState('')
  const [parentCode, setParentCode] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [files, setFiles] = useState([])
  const [consent, setConsent] = useState(true)
  const [honeypot, setHoneypot] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Track by ID state
  const [trackCode, setTrackCode] = useState('')
  const [trackEmail, setTrackEmail] = useState(user?.email || '')
  const [trackError, setTrackError] = useState('')
  const [tracking, setTracking] = useState(false)

  // FAQ search
  const [faqQuery, setFaqQuery] = useState('')

  useEffect(() => {
    formTsRef.current = Date.now()
    let active = true
    supportApi
      .myTickets()
      .then((data) => {
        if (!active) return
        setTickets(data.tickets || [])
        setLoading(false)
      })
      .catch(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const reloadTickets = async () => {
    setLoading(true)
    try {
      const data = await supportApi.myTickets()
      setTickets(data.tickets || [])
      if (activeTicket) {
        const refreshed = (data.tickets || []).find((t) => t.ticketCode === activeTicket.ticketCode)
        if (refreshed) setActiveTicket(refreshed)
      }
      showToast('Tickets refreshed.', 'info')
    } catch {
      showToast('Could not refresh tickets.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const upsertLocalTicket = (next) => {
    setTickets((prev) => {
      const exists = prev.some((t) => t.ticketCode === next.ticketCode)
      return exists
        ? prev.map((t) => (t.ticketCode === next.ticketCode ? next : t))
        : [next, ...prev]
    })
    setActiveTicket(next)
  }

  const openRaise = ({ nextKind = 'support', nextCategory, nextParent = '' } = {}) => {
    setKind(nextKind)
    setCategory(nextCategory || (portal === 'brand' ? 'brands' : 'orders'))
    setParentCode(nextParent)
    setFormError('')
    formTsRef.current = Date.now()
    setActiveTicket(null)
    setTab('raise')
  }

  const handleFiles = async (e) => {
    const picked = Array.from(e.target.files || [])
    e.target.value = ''
    if (!picked.length) return
    if (files.length + picked.length > 2) {
      setFormError('You can attach up to 2 files per ticket.')
      return
    }
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
    for (const f of picked) {
      if (!allowed.includes(f.type)) {
        setFormError('Only JPG, PNG, WebP, or PDF files are supported.')
        return
      }
      if (f.size > 2 * 1024 * 1024) {
        setFormError('Each file must be 2 MB or smaller.')
        return
      }
    }
    try {
      const encoded = await Promise.all(picked.map(readAsDataUrl))
      setFiles((prev) => [...prev, ...encoded].slice(0, 2))
      setFormError('')
    } catch {
      setFormError('Could not read the selected file.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (title.trim().length < 3) {
      setFormError('Subject must be at least 3 characters.')
      return
    }
    if (body.trim().length < 10) {
      setFormError('Please describe your issue in at least 10 characters.')
      return
    }
    if (!consent) {
      setFormError('Please confirm the privacy notice checkbox.')
      return
    }

    setSubmitting(true)
    try {
      const res = await supportApi.create({
        kind,
        name: user?.name || '',
        email: user?.email || '',
        role: defaultRole,
        category,
        ref: refId.trim(),
        title: title.trim(),
        body: body.trim(),
        parent: kind === 'grievance' ? parentCode.trim() : '',
        files,
        consent: true,
        website_url: honeypot,
        _ts: formTsRef.current || Date.now() - 2000,
      })
      const created = res.ticket
      upsertLocalTicket(created)
      setTitle('')
      setBody('')
      setRefId('')
      setParentCode('')
      setFiles([])
      setTab('tickets')
      showToast(`Ticket ${created.ticketCode} raised!`, 'success')
    } catch (err) {
      setFormError(err.response?.data?.error || 'Could not raise ticket. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReply = async (e) => {
    e.preventDefault()
    if (!activeTicket || replyText.trim().length < 2) return
    setReplying(true)
    try {
      const res = await supportApi.reply(
        activeTicket.ticketCode,
        activeTicket.email || user?.email || '',
        replyText.trim()
      )
      upsertLocalTicket(res.ticket)
      setReplyText('')
      showToast('Reply sent to support team.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not send reply.', 'error')
    } finally {
      setReplying(false)
    }
  }

  const handleStatusChange = async (action) => {
    if (!activeTicket) return
    setUpdatingStatus(true)
    try {
      const res = await supportApi.setStatus(
        activeTicket.ticketCode,
        activeTicket.email || user?.email || '',
        action
      )
      upsertLocalTicket(res.ticket)
      showToast(action === 'close' ? 'Ticket closed.' : 'Ticket reopened.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update ticket status.', 'error')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleTrackLookup = async (e) => {
    e.preventDefault()
    setTrackError('')
    setTracking(true)
    try {
      const res = await supportApi.lookup(trackCode.trim().toUpperCase(), trackEmail.trim())
      setActiveTicket(res.ticket)
      setTab('tickets')
      showToast(`Found ${res.ticket.ticketCode}.`, 'success')
    } catch (err) {
      setTrackError(err.response?.data?.error || 'No matching ticket found.')
    } finally {
      setTracking(false)
    }
  }

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      showToast(`Copied ${code}`, 'success')
    } catch {
      showToast(code, 'info')
    }
  }

  const downloadReceipt = (t) => {
    const lines = [
      'EarlyStage.in — Support Ticket Receipt',
      `Ticket ID: ${t.ticketCode}`,
      `Type: ${t.kind === 'grievance' ? 'Grievance' : 'Support ticket'}`,
      `Status: ${t.status}`,
      `Category: ${CATEGORIES[t.category] || t.category}`,
      t.ref ? `Reference: ${t.ref}` : '',
      `Created: ${formatIST(t.createdAt || t.createdAtMs)}`,
      '',
      `Subject: ${t.title}`,
      t.body,
      '',
      'Timeline:',
      ...(t.events || []).map((ev) => `- ${formatIST(ev.at)} · ${ev.by} (${ev.title})${ev.text ? `: ${ev.text}` : ''}`),
    ]
    downloadTextFile(`EarlyStage-${t.ticketCode}.txt`, lines.filter(Boolean).join('\n'))
  }

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tickets.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false
      if (!q) return true
      return `${t.ticketCode} ${t.title} ${t.category} ${t.ref || ''}`.toLowerCase().includes(q)
    })
  }, [tickets, statusFilter, searchQuery])

  const openCount = tickets.filter((t) => t.status === 'Open').length
  const reviewCount = tickets.filter((t) => t.status === 'In review').length
  const closedCount = tickets.filter((t) => t.status === 'Closed').length

  const faqList = useMemo(() => {
    const rows = FAQS[portal] || FAQS.customer
    const q = faqQuery.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(([titleQ, ans]) => `${titleQ} ${ans}`.toLowerCase().includes(q))
  }, [portal, faqQuery])

  return (
    <div className="phc-wrap anim-in">
      {/* Header */}
      <div className="phc-head">
        <div>
          <h1>Help centre</h1>
          <p>Raise a support ticket, reply to team updates, and track every query live.</p>
        </div>
        <div className="phc-head-actions">
          <button type="button" className="phc-btn" onClick={reloadTickets}>
            <RefreshCw size={15} aria-hidden="true" />
            Refresh
          </button>
          <button type="button" className="phc-btn primary" onClick={() => openRaise({ nextKind: 'support' })}>
            <Plus size={16} aria-hidden="true" />
            Raise ticket
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="phc-kpis">
        <div className="phc-kpi">
          <span>Total tickets</span>
          <strong>{tickets.length}</strong>
        </div>
        <div className="phc-kpi">
          <span>Open</span>
          <strong>{openCount}</strong>
        </div>
        <div className="phc-kpi">
          <span>In review</span>
          <strong>{reviewCount}</strong>
        </div>
        <div className="phc-kpi">
          <span>Resolved / closed</span>
          <strong>{closedCount}</strong>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="phc-tabs" role="tablist" aria-label="Help centre sections">
        <button
          type="button"
          className={`phc-tab ${tab === 'tickets' ? 'active' : ''}`}
          onClick={() => {
            setActiveTicket(null)
            setTab('tickets')
          }}
        >
          <Ticket size={15} aria-hidden="true" />
          My tickets
          {tickets.length > 0 && <span className="phc-tab-count">{tickets.length}</span>}
        </button>
        <button
          type="button"
          className={`phc-tab ${tab === 'raise' ? 'active' : ''}`}
          onClick={() => openRaise({ nextKind: kind })}
        >
          <Plus size={15} aria-hidden="true" />
          Raise a ticket
        </button>
        <button
          type="button"
          className={`phc-tab ${tab === 'track' ? 'active' : ''}`}
          onClick={() => {
            setActiveTicket(null)
            setTab('track')
          }}
        >
          <Search size={15} aria-hidden="true" />
          Track by ID
        </button>
        <button
          type="button"
          className={`phc-tab ${tab === 'faq' ? 'active' : ''}`}
          onClick={() => {
            setActiveTicket(null)
            setTab('faq')
          }}
        >
          <Headset size={15} aria-hidden="true" />
          FAQs &amp; contact
        </button>
      </div>

      {/* TAB: MY TICKETS / THREAD */}
      {tab === 'tickets' && (
        <section className="phc-panel">
          {activeTicket ? (
            <div>
              <div className="phc-thread-head">
                <div style={{ display: 'grid', gap: 6 }}>
                  <button
                    type="button"
                    className="phc-btn sm"
                    style={{ width: 'fit-content' }}
                    onClick={() => setActiveTicket(null)}
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    All tickets
                  </button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    <span className="phc-code">#{activeTicket.ticketCode}</span>
                    {activeTicket.kind === 'grievance' && (
                      <span className="phc-kind-tag">
                        <Flag size={11} aria-hidden="true" />
                        Grievance
                      </span>
                    )}
                    <span className={`phc-status ${statusClass(activeTicket.status)}`}>
                      {activeTicket.status}
                    </span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: 20 }}>{activeTicket.title}</h2>
                </div>

                <div className="phc-thread-actions">
                  <button
                    type="button"
                    className="phc-btn sm"
                    onClick={() => copyCode(activeTicket.ticketCode)}
                  >
                    <ClipboardCopy size={14} aria-hidden="true" />
                    Copy ID
                  </button>
                  <button
                    type="button"
                    className="phc-btn sm"
                    onClick={() => downloadReceipt(activeTicket)}
                  >
                    <Download size={14} aria-hidden="true" />
                    Receipt
                  </button>
                  {activeTicket.status === 'Closed' ? (
                    <button
                      type="button"
                      className="phc-btn sm"
                      disabled={updatingStatus}
                      onClick={() => handleStatusChange('reopen')}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      Reopen
                    </button>
                  ) : activeTicket.status !== 'Escalated' ? (
                    <>
                      <button
                        type="button"
                        className="phc-btn sm"
                        disabled={updatingStatus}
                        onClick={() => handleStatusChange('close')}
                      >
                        Close ticket
                      </button>
                      {activeTicket.kind === 'support' && !activeTicket.childCode && (
                        <button
                          type="button"
                          className="phc-btn sm danger"
                          onClick={() =>
                            openRaise({
                              nextKind: 'grievance',
                              nextCategory: activeTicket.category,
                              nextParent: activeTicket.ticketCode,
                            })
                          }
                        >
                          <Flag size={14} aria-hidden="true" />
                          Escalate
                        </button>
                      )}
                    </>
                  ) : null}
                </div>
              </div>

              <div className="phc-meta-grid">
                <div>
                  <span>Category</span>
                  <strong>{CATEGORIES[activeTicket.category] || activeTicket.category}</strong>
                </div>
                <div>
                  <span>Raised on</span>
                  <strong>{formatIST(activeTicket.createdAt || activeTicket.createdAtMs)}</strong>
                </div>
                <div>
                  <span>Reference</span>
                  <strong>{activeTicket.ref || '—'}</strong>
                </div>
                <div>
                  <span>Linked ticket</span>
                  <strong>{activeTicket.childCode || activeTicket.parentCode || '—'}</strong>
                </div>
              </div>

              <div className="phc-msg">
                <div className="phc-msg-head">
                  <strong>{activeTicket.name} (Original message)</strong>
                  <span>{formatIST(activeTicket.createdAt || activeTicket.createdAtMs)}</span>
                </div>
                <p>{activeTicket.body}</p>
                {Array.isArray(activeTicket.files) && activeTicket.files.length > 0 && (
                  <div className="phc-attach-list">
                    {activeTicket.files.map((f) => (
                      <a
                        key={`${activeTicket.ticketCode}-${f.index}`}
                        className="phc-attach-pill"
                        href={supportApi.attachmentUrl(
                          activeTicket.ticketCode,
                          f.index,
                          activeTicket.email || user?.email
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download size={13} aria-hidden="true" />
                        {f.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="phc-timeline" aria-label="Ticket conversation timeline">
                {(activeTicket.events || []).map((ev, idx) => {
                  const isTeam =
                    ev.by === 'Support team' ||
                    ev.by === 'Grievance Officer' ||
                    String(ev.title || '').includes('Reply from')
                  const isSystem = !ev.text
                  return (
                    <div
                      key={`${ev.at || idx}-${idx}`}
                      className={`phc-msg ${isTeam ? 'support' : isSystem ? 'system' : ''}`}
                    >
                      <div className="phc-msg-head">
                        <strong>
                          {ev.by} · {ev.title}
                        </strong>
                        <span>{formatIST(ev.at)}</span>
                      </div>
                      {ev.text && <p>{ev.text}</p>}
                    </div>
                  )
                })}
              </div>

              {activeTicket.status === 'Closed' ? (
                <div className="phc-alert">
                  <Info size={16} aria-hidden="true" />
                  <span>This ticket is closed. Reopen it above to send another reply.</span>
                </div>
              ) : activeTicket.status === 'Escalated' ? (
                <div className="phc-alert">
                  <Flag size={16} aria-hidden="true" />
                  <span>
                    This ticket was escalated to Grievance{' '}
                    <strong>{activeTicket.childCode}</strong>. Track updates inside that grievance.
                  </span>
                </div>
              ) : (
                <form className="phc-reply-box" onSubmit={handleReply}>
                  <label className="phc-field">
                    Add a reply or follow-up
                    <textarea
                      required
                      minLength={2}
                      maxLength={1400}
                      placeholder="Write your reply here — our support team sees it instantly."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                  </label>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="submit"
                      className="phc-btn primary"
                      disabled={replying || replyText.trim().length < 2}
                    >
                      <SendHorizontal size={15} aria-hidden="true" />
                      {replying ? 'Sending…' : 'Send reply'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div>
              <div className="phc-toolbar">
                <div className="phc-filter-row" role="group" aria-label="Filter tickets by status">
                  {STATUS_FILTERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`phc-chip-btn ${statusFilter === st ? 'active' : ''}`}
                      onClick={() => setStatusFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <label className="phc-search">
                  <Search size={15} aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Search ticket ID or subject"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </label>
              </div>

              {loading ? (
                <p style={{ fontSize: 14, color: '#657081', margin: 0 }}>Loading your tickets…</p>
              ) : filteredTickets.length === 0 ? (
                <div className="phc-empty">
                  <MessageSquare size={34} color="#205bef" aria-hidden="true" />
                  <h3>
                    {tickets.length === 0 ? 'No support tickets yet' : 'No matching tickets'}
                  </h3>
                  <p>
                    {tickets.length === 0
                      ? 'Need help with an order, payment, OTP, or brand listing? Raise a ticket and track every reply right here.'
                      : 'Try clearing your search or selecting another status filter.'}
                  </p>
                  {tickets.length === 0 ? (
                    <button
                      type="button"
                      className="phc-btn primary"
                      onClick={() => openRaise({ nextKind: 'support' })}
                    >
                      <Plus size={16} aria-hidden="true" />
                      Raise your first ticket
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="phc-btn"
                      onClick={() => {
                        setStatusFilter('All')
                        setSearchQuery('')
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="phc-ticket-list">
                  {filteredTickets.map((t) => {
                    const lastEvent = (t.events || []).at(-1)
                    return (
                      <button
                        key={t.ticketCode}
                        type="button"
                        className="phc-ticket-card"
                        onClick={() => setActiveTicket(t)}
                      >
                        <div className="phc-ticket-top">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span className="phc-code">#{t.ticketCode}</span>
                            {t.kind === 'grievance' && (
                              <span className="phc-kind-tag">
                                <Flag size={11} aria-hidden="true" />
                                Grievance
                              </span>
                            )}
                            <span style={{ fontSize: 12, color: '#657081', fontWeight: 600 }}>
                              {CATEGORIES[t.category] || t.category}
                            </span>
                          </div>
                          <span className={`phc-status ${statusClass(t.status)}`}>{t.status}</span>
                        </div>
                        <h3 className="phc-ticket-title">{t.title}</h3>
                        <p className="phc-ticket-preview">
                          {lastEvent?.text || t.body}
                        </p>
                        <div className="phc-ticket-meta">
                          <span>
                            <History size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} aria-hidden="true" />
                            {formatIST(lastEvent?.at || t.updatedAt || t.createdAt)} · {(t.events || []).length} update{(t.events || []).length === 1 ? '' : 's'}
                          </span>
                          <span style={{ color: '#205bef', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            Open thread <ArrowRight size={14} aria-hidden="true" />
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB: RAISE A TICKET */}
      {tab === 'raise' && (
        <section className="phc-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>
              {kind === 'grievance' ? 'File a formal grievance' : 'Raise a support ticket'}
            </h2>
            <div className="phc-filter-row">
              <button
                type="button"
                className={`phc-chip-btn ${kind === 'support' ? 'active' : ''}`}
                onClick={() => setKind('support')}
              >
                Support ticket
              </button>
              <button
                type="button"
                className={`phc-chip-btn ${kind === 'grievance' ? 'active' : ''}`}
                onClick={() => setKind('grievance')}
              >
                Grievance (Escalate)
              </button>
            </div>
          </div>

          <div className="phc-topics">
            {TOPICS.map((tp) => (
              <button
                key={tp.key}
                type="button"
                className={`phc-topic ${category === tp.key ? 'active' : ''}`}
                onClick={() => setCategory(tp.key)}
              >
                <img src={tp.pic} alt="" />
                <span>
                  <strong>{tp.name}</strong>
                  <small>{tp.desc}</small>
                </span>
              </button>
            ))}
          </div>

          <form className="phc-form" onSubmit={handleSubmit}>
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              className="phc-hp"
              aria-hidden="true"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />

            <div className="phc-grid-2">
              <label className="phc-field">
                Category
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {Object.entries(CATEGORIES).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="phc-field">
                {REF_LABELS[category] || 'Reference ID (optional)'}
                <input
                  maxLength={100}
                  placeholder="Optional"
                  value={refId}
                  onChange={(e) => setRefId(e.target.value)}
                />
              </label>
            </div>

            {kind === 'grievance' && (
              <label className="phc-field">
                Linked ticket ID (optional)
                <input
                  maxLength={32}
                  placeholder="e.g. ES-A1B2C3"
                  value={parentCode}
                  onChange={(e) => setParentCode(e.target.value.toUpperCase())}
                />
              </label>
            )}

            <label className="phc-field">
              Subject
              <input
                required
                minLength={3}
                maxLength={120}
                placeholder="Short summary of your issue"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <label className="phc-field">
              Describe what happened
              <textarea
                required
                minLength={10}
                maxLength={2000}
                placeholder="Include dates, order/payment details, or steps to reproduce. Never share passwords, OTPs, CVVs, or UPI PINs."
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </label>

            <div className="phc-upload">
              <div>
                <strong>Attachments (optional · up to 2 files)</strong>
                <small>JPG, PNG, WebP, or PDF up to 2 MB each. Redact sensitive numbers first.</small>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                multiple
                hidden
                onChange={handleFiles}
              />
              <button
                type="button"
                className="phc-btn sm"
                disabled={files.length >= 2}
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadCloud size={15} aria-hidden="true" />
                Add file ({files.length}/2)
              </button>
            </div>

            {files.length > 0 && (
              <div className="phc-attach-list">
                {files.map((f, idx) => (
                  <span key={`${f.name}-${idx}`} className="phc-attach-pill">
                    {f.name}
                    <button
                      type="button"
                      aria-label={`Remove ${f.name}`}
                      style={{ border: 0, background: 'none', cursor: 'pointer', padding: 0, color: '#b42318' }}
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <label className="phc-check">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                Submitting as <strong>{user?.name}</strong> ({user?.email}). I agree to EarlyStage’s{' '}
                <Link to="/privacy" style={{ color: '#174eba', fontWeight: 600 }}>
                  Privacy Policy
                </Link>{' '}
                for handling this support request.
              </span>
            </label>

            {formError && (
              <div className="phc-alert error">
                <Info size={16} aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="phc-btn" onClick={() => setTab('tickets')}>
                Cancel
              </button>
              <button type="submit" className="phc-btn primary" disabled={submitting}>
                <SendHorizontal size={15} aria-hidden="true" />
                {submitting
                  ? 'Submitting…'
                  : kind === 'grievance'
                    ? 'Submit grievance'
                    : 'Submit ticket'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB: TRACK BY ID */}
      {tab === 'track' && (
        <section className="phc-panel">
          <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>Track a ticket by ID</h2>
          <p style={{ margin: '0 0 16px', fontSize: 13.5, color: '#657081' }}>
            Raised a ticket from the public Contact page or another email? Look it up directly here.
          </p>
          <form className="phc-form" onSubmit={handleTrackLookup}>
            <div className="phc-grid-2">
              <label className="phc-field">
                Ticket ID
                <input
                  required
                  placeholder="e.g. ES-A1B2C3 or GR-9X8Y7Z"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value.toUpperCase())}
                />
              </label>
              <label className="phc-field">
                Email used on the ticket
                <input
                  required
                  type="email"
                  value={trackEmail}
                  onChange={(e) => setTrackEmail(e.target.value)}
                />
              </label>
            </div>
            {trackError && (
              <div className="phc-alert error">
                <Info size={16} aria-hidden="true" />
                <span>{trackError}</span>
              </div>
            )}
            <div>
              <button type="submit" className="phc-btn primary" disabled={tracking}>
                <Search size={15} aria-hidden="true" />
                {tracking ? 'Searching…' : 'Find ticket'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB: FAQS & CONTACT */}
      {tab === 'faq' && (
        <section className="phc-panel">
          <div className="phc-toolbar">
            <h2 style={{ margin: 0, fontSize: 20 }}>Quick answers</h2>
            <label className="phc-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search help articles"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
              />
            </label>
          </div>

          <div className="phc-faq-list">
            {faqList.length === 0 ? (
              <p style={{ fontSize: 13.5, color: '#657081' }}>No matching answers. Raise a ticket instead!</p>
            ) : (
              faqList.map(([q, a, cat]) => (
                <details key={q} className="phc-faq-item">
                  <summary>{q}</summary>
                  <p>{a}</p>
                  <button
                    type="button"
                    className="phc-btn sm"
                    style={{ marginTop: 10 }}
                    onClick={() => openRaise({ nextKind: 'support', nextCategory: cat })}
                  >
                    Ask about this <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </details>
              ))
            )}
          </div>

          <div className="phc-contact-grid">
            <div className="phc-info-card">
              <h3>
                <Building2 size={16} color="#205bef" aria-hidden="true" />
                Support desk
              </h3>
              <p style={{ margin: 0, color: '#4d586b' }}>{DIRECTORY.entity} · CIN {DIRECTORY.cin}</p>
              <a href={`mailto:${DIRECTORY.support}`}>
                <Mail size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} aria-hidden="true" />
                {DIRECTORY.support}
              </a>
              <span style={{ color: '#657081' }}>{DIRECTORY.hours}</span>
              <span style={{ color: '#657081', fontSize: 12.5 }}>{DIRECTORY.office}</span>
            </div>

            <div className="phc-info-card">
              <h3>
                <ShieldCheck size={16} color="#205bef" aria-hidden="true" />
                Grievance Officer
              </h3>
              <strong>{DIRECTORY.grievance.name}</strong>
              <a href={`mailto:${DIRECTORY.grievance.email}`}>
                <Mail size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} aria-hidden="true" />
                {DIRECTORY.grievance.email}
              </a>
              <a href={`tel:${DIRECTORY.grievance.phone.replace(/\s+/g, '')}`}>
                <Smartphone size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} aria-hidden="true" />
                {DIRECTORY.grievance.phone}
              </a>
              <button
                type="button"
                className="phc-btn sm danger"
                style={{ width: 'fit-content', marginTop: 4 }}
                onClick={() => openRaise({ nextKind: 'grievance', nextCategory: 'privacy' })}
              >
                <Flag size={13} aria-hidden="true" />
                File a grievance
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
