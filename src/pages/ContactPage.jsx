import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  ClipboardCopy,
  Clock3,
  Download,
  Flag,
  Headset,
  History,
  Info,
  Mail,
  Plus,
  RotateCcw,
  Search,
  SendHorizontal,
  ShieldCheck,
  Smartphone,
  Ticket,
  UploadCloud,
  X,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supportApi } from '../api/supportApi'
import { useAuth } from '../hooks/useAuth'
import { useMarketplace } from '../hooks/useMarketplace'
import { downloadTextFile } from '../utils/customerPortalHelpers'

const DIRECTORY = {
  name: 'EarlyStage.in',
  entity: 'Gharbazaar Private Limited',
  office:
    'BP75, Bharampuri Colony, near Govt. ITI, Delhi Road, Saharanpur Kutchery, Saharanpur, Uttar Pradesh 247001, India',
  cin: 'U68100UP2026PTC240523',
  incorporated: '5 January 2026',
  registration: '240523',
  registrar: 'RoC Uttar Pradesh II',
  support: 'earlystage.in@gmail.com',
  hours: '10 am – 6 pm IST',
  days: 'Monday to Friday',
  grievance: {
    name: 'Vishu Panwar',
    title: 'Grievance Officer',
    email: 'vishupanwar00011@gmail.com',
    phone: '+91 81718 64219',
  },
}

const TOPICS = [
  { key: 'orders', name: 'Orders & delivery', desc: 'Shipping, returns and refunds', pic: '/contact/orders.webp' },
  { key: 'billing', name: 'Payments & tokens', desc: 'Billing, wallet and auction bids', pic: '/contact/wallet.webp' },
  { key: 'brands', name: 'Brand support', desc: 'Listings, launches and leads', pic: '/contact/shop.webp' },
  { key: 'account', name: 'Account & security', desc: 'Login, OTP and privacy', pic: '/contact/shield.png' },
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

const ROLES = ['Customer', 'Brand / Founder', 'Course participant', 'Partner / Media', 'Visitor']

const REF_LABELS = {
  billing: 'Transaction or invoice ID',
  orders: 'Order ID',
  brands: 'Brand name or listing URL',
  services: 'Service request ID',
  report: 'Brand or listing URL',
  course: 'Enrolment ID',
}

const FAQ_GROUPS = [
  [
    'Tickets',
    [
      ['How do I raise a support ticket?', 'Select Raise a ticket, choose a topic and describe what happened. Include a relevant order or transaction reference if you have one. After submission, copy your ticket ID or download the receipt.', 'raise', 'Raise a ticket'],
      ['How can I check my ticket status?', 'Select Track ticket and enter your ticket ID and the email address you used. Open the timeline to see updates, add a message or close the ticket.', 'track', 'Track a ticket'],
      ['What if my issue hasn’t been resolved?', 'You can add a follow-up to the original ticket or escalate it from the timeline. You can also file a grievance directly without a previous ticket. Keep any relevant dates and references handy.', 'grievance', 'File a grievance'],
      ['What can I attach as evidence?', 'Add up to two screenshots or PDF files, each up to 2 MB. Cover card and account numbers, ID numbers and private addresses. Never include a password, OTP, CVV or UPI PIN.'],
    ],
  ],
  [
    'Orders',
    [
      ['Where can I find my order and tracking details?', 'In the Customer Portal, open My Orders, select the order and check its status. If the brand has added a tracking reference, you’ll find it there.', 'topic-orders', 'Get order help'],
      ['How do I request a cancellation, return or refund?', 'Check the seller’s cancellation and return terms on the brand page. Contact the seller with your order reference and the issue. If you still need help, attach a redacted screenshot to an order ticket.', 'topic-orders', 'Get order help'],
      ['How can I report a misleading listing or a suspicious seller?', 'Share the brand name, page link and a screenshot of the claim. If a payment looks unauthorised, contact your bank or payment provider promptly as well.', 'topic-report', 'Report a listing'],
    ],
  ],
  [
    'Payments',
    [
      ['What happens to my tokens after an auction?', 'One bidding token represents ₹1. The top 20 distinct brands spend their locked bids on 60-day slots. Other bids return to the available balance after settlement. Raising a bid locks only the increase.', 'topic-billing', 'Get wallet help'],
      ['A payment went through but my balance hasn’t changed. What should I do?', 'Check Token Wallet and Payments & Billing before trying again. Share the payment reference, amount and time in IST in a ticket. Hide sensitive payment details in screenshots.', 'topic-billing', 'Report a payment issue'],
      ['Where can I find my invoice?', 'Go to Payments & Billing in your portal and open the invoices or receipts section. Check your billing name and GST details. For corrections, include the invoice number in a billing ticket.', 'topic-billing', 'Get billing help'],
    ],
  ],
  [
    'Brands',
    [
      ['How do I launch a product on EarlyStage?', 'Go to Launch Product in the Brand Portal. Submit your details for review, then check My Brands. Once eligible, you can enter the daily auction from 9 am to 4 pm IST. Earlier bids win ties.', 'link-launch', 'Launch a product'],
      ['Does my brand page disappear after 60 days?', 'A winning product drop gets 60 days in the showcase. Your published Brand Registry page is separate and stays live — update it anytime from your Brand Portal.', 'link-registry', 'Open Brand Registry'],
      ['How do I check a service quote?', 'Open Service Requests in your Brand Portal. Select the request for the latest estimate and timeline. Include the request ID if you need help with a quote.', 'topic-services', 'Get service help'],
      ['Is incubation included in the Startup Course?', 'The Startup Course is paid. Incubation is optional and paid separately, with no equity taken. Select Course & incubation if you have a question about enrolment, access or mentorship.', 'topic-course', 'Ask about the course'],
    ],
  ],
  [
    'Account',
    [
      ['I didn’t receive my email OTP. What should I do?', 'Check the email address, your spam folder and your inbox filters. Wait for the resend timer and request a new code. Use only the latest code. Support will never ask for your OTP.', 'topic-account', 'Get login help'],
      ['Can I get help without logging in?', 'Yes. Choose Visitor on the ticket form and use an email address you can access. If your question is about a locked account, explain the sign-in method you used without sharing your password.', 'topic-account', 'Get account help'],
      ['How do I report a login I don’t recognise?', 'Review Security & Login Activity in Settings, sign out other sessions and change your password. For Google sign-in, review your Google account security too.', 'topic-account', 'Report a security issue'],
      ['How can I request access, correction or deletion of my data?', 'Use the privacy section of your portal settings or raise a privacy request here. State what you want to access, change or remove under India’s DPDP Act, 2023.', 'topic-privacy', 'Make a privacy request'],
    ],
  ],
]

const ALL_QUESTIONS = FAQ_GROUPS.flatMap(([group, rows]) =>
  rows.map(([q, a, action, label]) => ({ group, q, a, action, label }))
)
const FEATURED_IDX = [0, 1, 4, 7, 10, 14, 2]

function formatIST(ts) {
  return (
    new Date(ts || Date.now()).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }) + ' IST'
  )
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve({ name: file.name, url: String(reader.result || ''), size: file.size })
    reader.onerror = () => reject(new Error('Could not read selected file.'))
    reader.readAsDataURL(file)
  })
}

function statusCls(status) {
  if (status === 'In review') return 'review'
  if (status === 'Escalated') return 'escalated'
  if (status === 'Closed') return 'closed'
  return ''
}

function makeEmptyDraft(user) {
  return {
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role === 'brand' ? 'Brand / Founder' : user?.role === 'customer' ? 'Customer' : '',
    category: '',
    ref: '',
    parent: '',
    title: '',
    body: '',
    consent: false,
    files: [],
  }
}

export function ContactPage() {
  const { user } = useAuth()
  const { showToast } = useMarketplace()
  const ticketsRef = useRef(null)
  const faqsRef = useRef(null)
  const companyRef = useRef(null)
  const [formLoadedAt] = useState(() => Date.now())

  const [view, setView] = useState('raise') // 'raise' | 'track' | 'grievance' | 'detail'
  const [draft, setDraft] = useState(() => makeEmptyDraft(user))
  const [honeypot, setHoneypot] = useState('')
  const [fileError, setFileError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  const [trackId, setTrackId] = useState('')
  const [trackEmail, setTrackEmail] = useState(user?.email || '')
  const [trackError, setTrackError] = useState('')

  const [currentTicket, setCurrentTicket] = useState(null)
  const [freshCreated, setFreshCreated] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [replyError, setReplyError] = useState('')
  const [emailModalOpen, setEmailModalOpen] = useState(false)

  const [faqGroup, setFaqGroup] = useState('All')
  const [faqQuery, setFaqQuery] = useState('')
  const [faqExpanded, setFaqExpanded] = useState(false)

  const scrollTo = (ref) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const openRaiseWithTopic = (catKey) => {
    setDraft((prev) => ({
      ...prev,
      category: catKey,
      ref: prev.category === catKey ? prev.ref : '',
      role: prev.role || (catKey === 'orders' ? 'Customer' : catKey === 'brands' ? 'Brand / Founder' : catKey === 'course' ? 'Course participant' : ''),
    }))
    setView('raise')
    setFormError('')
    setTimeout(() => scrollTo(ticketsRef), 30)
  }

  const copyText = async (val, label = 'Copied to clipboard.') => {
    try {
      await navigator.clipboard.writeText(val)
      showToast(label, 'success')
    } catch {
      showToast('Copy failed — please select and copy manually.', 'error')
    }
  }

  const handleFiles = async (fileList) => {
    const incoming = Array.from(fileList || [])
    if (!incoming.length) return
    setFileError('')
    if (incoming.length + draft.files.length > 2) {
      setFileError('Add up to two attachments.')
      return
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (incoming.some((f) => !allowedTypes.includes(f.type))) {
      setFileError('Only JPG, PNG, WebP, or PDF files are supported.')
      return
    }
    if (incoming.some((f) => f.size > 2 * 1024 * 1024)) {
      setFileError('Choose files 2 MB or smaller.')
      return
    }
    try {
      const processed = await Promise.all(incoming.map(readAsDataUrl))
      setDraft((prev) => ({ ...prev, files: [...prev.files, ...processed].slice(0, 2) }))
    } catch (err) {
      setFileError(err.message)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    setBusy(true)
    try {
      const kind = view === 'grievance' ? 'grievance' : 'support'
      const res = await supportApi.create({
        kind,
        name: draft.name.trim(),
        email: draft.email.trim().toLowerCase(),
        role: draft.role,
        category: draft.category,
        ref: draft.ref.trim(),
        parent: kind === 'grievance' ? draft.parent.trim() : '',
        title: draft.title.trim(),
        body: draft.body.trim(),
        consent: draft.consent,
        files: draft.files.map(({ name, url }) => ({ name, url })),
        website_url: honeypot,
        _ts: formLoadedAt,
      })
      setCurrentTicket(res.ticket)
      setFreshCreated(true)
      setTrackId(res.ticket.ticketCode)
      setTrackEmail(res.ticket.email)
      setDraft(makeEmptyDraft(user))
      setView('detail')
      showToast(`${kind === 'grievance' ? 'Grievance' : 'Ticket'} ${res.ticket.ticketCode} created!`, 'success')
      setTimeout(() => scrollTo(ticketsRef), 30)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Could not submit your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleLookup = async (e, idOverride, emailOverride) => {
    e?.preventDefault()
    setTrackError('')
    setBusy(true)
    try {
      const code = (idOverride ?? trackId).trim().toUpperCase()
      const em = (emailOverride ?? trackEmail).trim().toLowerCase()
      const res = await supportApi.lookup(code, em)
      setCurrentTicket(res.ticket)
      setFreshCreated(false)
      setReplyText('')
      setReplyError('')
      setView('detail')
      setTimeout(() => scrollTo(ticketsRef), 30)
    } catch (err) {
      setTrackError(err.response?.data?.error || 'No matching ticket found.')
    } finally {
      setBusy(false)
    }
  }

  const handleReply = async (e) => {
    e.preventDefault()
    if (!currentTicket) return
    setReplyError('')
    setBusy(true)
    try {
      const res = await supportApi.reply(currentTicket.ticketCode, currentTicket.email, replyText.trim())
      setCurrentTicket(res.ticket)
      setReplyText('')
      showToast('Follow-up added to your ticket.', 'success')
    } catch (err) {
      setReplyError(err.response?.data?.error || 'Could not send follow-up.')
    } finally {
      setBusy(false)
    }
  }

  const handleStatusToggle = async (action) => {
    if (!currentTicket) return
    setBusy(true)
    try {
      const res = await supportApi.setStatus(currentTicket.ticketCode, currentTicket.email, action)
      setCurrentTicket(res.ticket)
      showToast(action === 'close' ? 'Ticket closed.' : 'Ticket reopened.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update ticket status.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleDownloadReceipt = (t) => {
    const recipient = t.kind === 'grievance' ? DIRECTORY.grievance.email : DIRECTORY.support
    const lines = [
      'EarlyStage.in · Support Receipt',
      `${t.ticketCode} · ${t.status}`,
      formatIST(t.createdAtMs || t.createdAt),
      `${t.kind === 'grievance' ? 'Grievance Officer' : 'Support team'} (${recipient})`,
      '',
      `${t.name} · ${t.email}`,
      `${t.role} · ${CATEGORIES[t.category] || t.category}`,
      t.title,
      t.ref ? `Reference: ${t.ref}` : '',
      '',
      t.body,
      t.parentCode || t.childCode ? `Related ID: ${t.parentCode || t.childCode}` : '',
      '',
      'Activity:',
      ...(t.events || []).map((ev) => [formatIST(ev.at), ev.by, ev.title, ev.text].filter(Boolean).join(' · ')),
    ].filter(Boolean)
    downloadTextFile(`${t.ticketCode}.txt`, lines.join('\n'))
  }

  const faqHits = useMemo(() => {
    const q = faqQuery.toLowerCase().trim()
    const terms = q ? q.split(/\s+/).filter(Boolean) : []
    return ALL_QUESTIONS.filter(
      (item) =>
        (faqGroup === 'All' || faqGroup === item.group) &&
        terms.every((t) => `${item.group} ${item.q} ${item.a}`.toLowerCase().includes(t))
    )
  }, [faqGroup, faqQuery])

  const compactFaqs = faqGroup === 'All' && !faqQuery.trim() && !faqExpanded
  const visibleFaqs = compactFaqs
    ? FEATURED_IDX.map((i) => ALL_QUESTIONS[i]).filter(Boolean)
    : faqHits

  const refLabel = REF_LABELS[draft.category] || ''

  const emailDraftText = currentTicket
    ? [
        currentTicket.kind === 'grievance' ? 'Dear Grievance Officer,' : 'Hello EarlyStage support,',
        '',
        currentTicket.body,
        '',
        currentTicket.ref ? `Reference — ${currentTicket.ref}` : '',
        currentTicket.parentCode ? `Original ID — ${currentTicket.parentCode}` : '',
        '',
        currentTicket.name,
        currentTicket.email,
      ].join('\r\n')
    : ''

  const emailRecipient = currentTicket?.kind === 'grievance' ? DIRECTORY.grievance.email : DIRECTORY.support

  return (
    <div className="es-contact anim-in">
      {/* Hero */}
      <section className="ec-hero">
        <div>
          <div className="ec-kicker">
            <Headset size={17} aria-hidden="true" />
            <span>Contact &amp; support</span>
          </div>
          <h1>
            How can we
            <br />
            <span>
              help you?
              <svg aria-hidden="true" viewBox="0 0 241 17" preserveAspectRatio="none">
                <path fill="#ffc51a" d="M2 15 Q96 -6 240 5 Q240 7 237 8 Q104 4 4 17Z" />
              </svg>
            </span>
          </h1>
          <p>Get help with an order, your account, a payment or your next brand launch.</p>
          <div className="ec-actions">
            <button
              type="button"
              className="ec-primary"
              onClick={() => {
                setView('raise')
                scrollTo(ticketsRef)
              }}
            >
              <Ticket size={18} aria-hidden="true" />
              Raise a ticket
            </button>
            <button
              type="button"
              className="ec-secondary"
              onClick={() => {
                setView('track')
                scrollTo(ticketsRef)
              }}
            >
              <Search size={18} aria-hidden="true" />
              Track ticket
            </button>
          </div>
          <div className="ec-jumps">
            <a href="#ec-directory">Contact details</a>
            <a href="#ec-grievance">Grievance Officer</a>
          </div>
        </div>

        <div className="ec-hero-art" aria-hidden="true">
          <svg viewBox="0 0 540 332" fill="none" className="ec-doodles">
            <g strokeLinecap="round">
              <path d="M146 246C-60 290 20 174 226 102S605 41 442 160" stroke="#74b733" strokeWidth="4.5" />
              <path d="M44 214c8-15 29-29 53-43M326 68c65-18 91-22 139-22" stroke="#fbfaf6" strokeWidth="1.4" strokeDasharray="3 7" />
              <path d="m129 34-15-14m28 5-6-14m-18 36-15-5M466 265l16 7m-24 5 11 13m2-37 15-1" stroke="#ff3b47" strokeWidth="5" />
              <path d="m94 145-9-6M411 75l15-9" stroke="#2d65ef" strokeWidth="4.5" />
              <path d="m76 183 4 13 12 4-12 4-4 13-4-13-12-4 12-4Z" stroke="#ffba0b" strokeWidth="2.8" />
              <circle cx="452" cy="109" r="5" fill="#ff564e" />
              <circle cx="139" cy="288" r="5" fill="#4ab477" />
            </g>
          </svg>
          <img src="/contact/help.webp" alt="" className="ec-headset" draggable="false" />
        </div>
      </section>

      {/* Topic Cards */}
      <section className="ec-topics" aria-label="Support topics">
        <div className="ec-between">
          <h2>What do you need help with?</h2>
          <button type="button" className="ec-link" onClick={() => scrollTo(faqsRef)}>
            Browse FAQs
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="ec-categories">
          {TOPICS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`ec-tile ${t.key}`}
              onClick={() => openRaiseWithTopic(t.key)}
            >
              <span className="ec-tile-top">
                <img src={t.pic} alt="" draggable="false" />
                <ArrowUpRight size={19} aria-hidden="true" />
              </span>
              <strong>{t.name}</strong>
              <small>{t.desc}</small>
            </button>
          ))}
        </div>
      </section>

      {/* Main Grid: Tickets & Directory */}
      <div className="ec-grid">
        <section ref={ticketsRef} className="ec-card" id="ec-tickets" aria-label="Support ticket portal">
          <div className="ec-tabs" role="group" aria-label="Ticket tools">
            <button
              type="button"
              className="ec-tab"
              aria-pressed={view === 'raise' || view === 'grievance'}
              onClick={() => setView('raise')}
            >
              <Ticket size={18} aria-hidden="true" />
              Raise a ticket
            </button>
            <button
              type="button"
              className="ec-tab"
              aria-pressed={view === 'track' || view === 'detail'}
              onClick={() => setView('track')}
            >
              <History size={18} aria-hidden="true" />
              Track ticket
            </button>
          </div>

          {/* RAISE / GRIEVANCE FORM */}
          {(view === 'raise' || view === 'grievance') && (
            <>
              <div className="ec-subheading">
                <h2>{view === 'grievance' ? 'File a grievance' : 'Raise a support ticket'}</h2>
                <p>
                  {view === 'grievance'
                    ? 'Describe your complaint and the outcome you’re seeking. You can file directly or link a previous ticket.'
                    : 'Tell us what happened so the right team can help.'}
                </p>
              </div>

              <form className="ec-form" onSubmit={handleCreate}>
                <div className="ec-hp" aria-hidden="true">
                  <label htmlFor="ec-hp-input">Website</label>
                  <input
                    id="ec-hp-input"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="ec-fields">
                  <label className="ec-field">
                    <span>
                      Full name <span className="ec-req">*</span>
                    </span>
                    <input
                      required
                      maxLength={90}
                      autoComplete="name"
                      placeholder="e.g. Aarav Sharma"
                      value={draft.name}
                      onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                    />
                  </label>
                  <label className="ec-field">
                    <span>
                      Email address <span className="ec-req">*</span>
                    </span>
                    <input
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={draft.email}
                      onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                    />
                  </label>
                  <label className="ec-field">
                    <span>
                      I’m a <span className="ec-req">*</span>
                    </span>
                    <span className="ec-select">
                      <select
                        required
                        value={draft.role}
                        onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))}
                      >
                        <option value="">Select your role</option>
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={17} aria-hidden="true" />
                    </span>
                  </label>
                  <label className="ec-field">
                    <span>
                      Issue category <span className="ec-req">*</span>
                    </span>
                    <span className="ec-select">
                      <select
                        required
                        value={draft.category}
                        onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value, ref: '' }))}
                      >
                        <option value="">Choose a topic</option>
                        {Object.entries(CATEGORIES).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={17} aria-hidden="true" />
                    </span>
                  </label>
                </div>

                {view === 'grievance' && (
                  <label className="ec-field">
                    <span>
                      Previous support ticket ID <small>(optional)</small>
                    </span>
                    <input
                      maxLength={32}
                      placeholder="Use the same email as the original ticket"
                      value={draft.parent}
                      onChange={(e) => setDraft((d) => ({ ...d, parent: e.target.value }))}
                    />
                  </label>
                )}

                {refLabel && (
                  <label className="ec-field">
                    <span>
                      {refLabel} <small>(optional)</small>
                    </span>
                    <input
                      maxLength={100}
                      placeholder="Enter the related reference"
                      value={draft.ref}
                      onChange={(e) => setDraft((d) => ({ ...d, ref: e.target.value }))}
                    />
                  </label>
                )}

                <label className="ec-field">
                  <span>
                    Subject <span className="ec-req">*</span>
                  </span>
                  <input
                    required
                    minLength={3}
                    maxLength={120}
                    placeholder="Briefly describe the issue"
                    value={draft.title}
                    onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                  />
                </label>

                <label className="ec-field">
                  <span className="ec-between">
                    <span>
                      {view === 'grievance' ? 'Complaint details' : 'Description'} <span className="ec-req">*</span>
                    </span>
                    <small>{draft.body.length} / 2000</small>
                  </span>
                  <textarea
                    rows={4}
                    minLength={10}
                    maxLength={2000}
                    required
                    placeholder="Include relevant dates, what went wrong and what you’ve tried."
                    value={draft.body}
                    onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
                  />
                </label>

                <div className="ec-field">
                  <span>
                    Attachments <small>(optional)</small>
                  </span>
                  <label
                    className={`ec-drop ${dragOver ? 'over' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragOver(true)
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragOver(false)
                      handleFiles(e.dataTransfer.files)
                    }}
                  >
                    <UploadCloud size={24} aria-hidden="true" />
                    <span>
                      <strong>Upload files</strong> or drag and drop
                      <small>Up to 2 files · JPG, PNG, WebP or PDF · 2 MB each</small>
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      aria-label="Upload attachments"
                      onChange={(e) => {
                        handleFiles(e.target.files)
                        e.target.value = ''
                      }}
                    />
                  </label>
                  {draft.files.length > 0 && (
                    <div className="ec-files">
                      {draft.files.map((f, idx) => (
                        <div key={`${f.name}-${idx}`}>
                          <span>{f.name}</span>
                          <button
                            type="button"
                            className="ec-circle-sm"
                            aria-label={`Remove ${f.name}`}
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                files: d.files.filter((_, i) => i !== idx),
                              }))
                            }
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {fileError && <p className="ec-err" role="alert">{fileError}</p>}
                </div>

                <div className="ec-safe">
                  <ShieldCheck size={17} aria-hidden="true" />
                  <span>Never share passwords, OTPs, PINs or full card details.</span>
                </div>

                <label className="ec-consent">
                  <input
                    type="checkbox"
                    required
                    checked={draft.consent}
                    onChange={(e) => setDraft((d) => ({ ...d, consent: e.target.checked }))}
                  />
                  <span>
                    I consent to EarlyStage storing my name, email, details, and attachments to respond to this request per India’s DPDP Act, 2023.{' '}
                    <Link to="/privacy" className="ec-link" style={{ fontSize: 'inherit' }}>
                      Privacy notice
                    </Link>
                  </span>
                </label>

                {formError && <p className="ec-err" role="alert">{formError}</p>}

                <div className="ec-actions">
                  <button type="submit" className="ec-primary" disabled={busy}>
                    {busy ? 'Submitting…' : view === 'grievance' ? 'Submit grievance' : 'Submit ticket'}
                    <SendHorizontal size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="ec-quiet"
                    onClick={() => {
                      if (view === 'grievance') setView('raise')
                      else setDraft(makeEmptyDraft(user))
                      setFormError('')
                    }}
                  >
                    {view === 'grievance' ? 'Back to support' : 'Clear form'}
                  </button>
                </div>
              </form>
            </>
          )}

          {/* TRACK FORM */}
          {view === 'track' && (
            <>
              <div className="ec-subheading">
                <h2>Track your ticket</h2>
                <p>Use your support or grievance ID and the email you provided.</p>
              </div>
              <form className="ec-form" onSubmit={handleLookup}>
                <label className="ec-field">
                  <span>
                    Ticket ID <span className="ec-req">*</span>
                  </span>
                  <input
                    required
                    autoComplete="off"
                    maxLength={32}
                    placeholder="e.g. ES-A1B2C3"
                    value={trackId}
                    onChange={(e) => setTrackId(e.target.value)}
                  />
                </label>
                <label className="ec-field">
                  <span>
                    Email address <span className="ec-req">*</span>
                  </span>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={trackEmail}
                    onChange={(e) => setTrackEmail(e.target.value)}
                  />
                </label>
                {trackError && <p className="ec-err" role="alert">{trackError}</p>}
                <div className="ec-actions">
                  <button type="submit" className="ec-primary" disabled={busy}>
                    {busy ? 'Checking…' : 'Check status'}
                    <Search size={17} aria-hidden="true" />
                  </button>
                </div>
              </form>

              <div className="ec-hint">
                <Info size={19} aria-hidden="true" />
                <span>Your ticket ID is stored securely in MongoDB and shown on your downloadable receipt after submitting.</span>
              </div>

              <h3 className="ec-legend-title">What each status means</h3>
              <dl className="ec-legend">
                <div>
                  <dt>Open</dt>
                  <dd>A new request or follow-up is waiting for review.</dd>
                </div>
                <div>
                  <dt>In review</dt>
                  <dd>Check the activity timeline for a reply or update.</dd>
                </div>
                <div>
                  <dt>Escalated</dt>
                  <dd>Use the linked grievance ID for further updates.</dd>
                </div>
                <div>
                  <dt>Closed</dt>
                  <dd>Reopen the ticket if you need more help.</dd>
                </div>
              </dl>
            </>
          )}

          {/* TICKET DETAIL */}
          {view === 'detail' && currentTicket && (
            <div>
              {freshCreated && (
                <div className="ec-success">
                  <CircleCheck size={23} aria-hidden="true" />
                  <div>
                    <strong>{currentTicket.kind === 'grievance' ? 'Grievance' : 'Ticket'} created</strong>
                    <p>Saved securely. Keep your ticket ID ({currentTicket.ticketCode}) to track updates anytime.</p>
                  </div>
                </div>
              )}

              <div className="ec-between ec-id-row">
                <strong>
                  {currentTicket.ticketCode}
                  <button
                    type="button"
                    className="ec-circle-sm"
                    aria-label="Copy ticket ID"
                    onClick={() => copyText(currentTicket.ticketCode, 'Ticket ID copied.')}
                  >
                    <ClipboardCopy size={16} />
                  </button>
                </strong>
                <span className={`ec-status ${statusCls(currentTicket.status)}`}>
                  {currentTicket.status}
                </span>
              </div>

              <h2>{currentTicket.title}</h2>
              <p style={{ marginTop: 6, fontSize: 14 }}>
                {currentTicket.name} · {currentTicket.email}
                <br />
                {CATEGORIES[currentTicket.category] || currentTicket.category} ·{' '}
                {currentTicket.kind === 'grievance' ? 'Grievance Officer' : 'Support team'}
                {currentTicket.ref ? ` · ${currentTicket.ref}` : ''}
              </p>

              <p className="ec-body-copy">{currentTicket.body}</p>

              {(currentTicket.files || []).map((f) => (
                <a
                  key={f.index}
                  className="ec-link"
                  style={{ marginTop: 10, fontSize: 14 }}
                  href={supportApi.attachmentUrl(currentTicket.ticketCode, f.index, currentTicket.email)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download size={15} aria-hidden="true" />
                  {f.name}
                </a>
              ))}

              {(currentTicket.parentCode || currentTicket.childCode) && (
                <button
                  type="button"
                  className="ec-link"
                  style={{ marginTop: 12, fontSize: 14 }}
                  onClick={() =>
                    handleLookup(null, currentTicket.parentCode || currentTicket.childCode, currentTicket.email)
                  }
                >
                  {currentTicket.parentCode ? 'Original ticket' : 'Linked grievance'} ·{' '}
                  {currentTicket.parentCode || currentTicket.childCode}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              )}

              <div className="ec-actions" style={{ marginTop: 20 }}>
                <button
                  type="button"
                  className="ec-secondary"
                  style={{ minHeight: 42, padding: '9px 15px', fontSize: 14 }}
                  onClick={() => handleDownloadReceipt(currentTicket)}
                >
                  <Download size={16} aria-hidden="true" />
                  Download receipt
                </button>
                <button
                  type="button"
                  className="ec-secondary"
                  style={{ minHeight: 42, padding: '9px 15px', fontSize: 14 }}
                  onClick={() => setEmailModalOpen(true)}
                >
                  <Mail size={16} aria-hidden="true" />
                  Open email draft
                </button>
              </div>

              <div className="ec-between" style={{ margin: '24px 0 16px' }}>
                <h3 style={{ fontSize: 18 }}>Ticket activity</h3>
                <button
                  type="button"
                  className="ec-link"
                  style={{ fontSize: 13 }}
                  disabled={busy}
                  onClick={() => handleLookup(null, currentTicket.ticketCode, currentTicket.email)}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Refresh
                </button>
              </div>

              <ol className="ec-timeline">
                {(currentTicket.events || []).map((ev, i) => (
                  <li key={`${ev.title}-${i}`}>
                    <strong>{ev.title}</strong>
                    <small>
                      {ev.by} · {formatIST(ev.at)}
                    </small>
                    {ev.text && <p>{ev.text}</p>}
                  </li>
                ))}
              </ol>

              {currentTicket.status !== 'Closed' && !currentTicket.childCode && (
                <form className="ec-form" onSubmit={handleReply} style={{ marginTop: 12 }}>
                  <label className="ec-field">
                    <span>Add a follow-up</span>
                    <textarea
                      rows={3}
                      required
                      minLength={2}
                      maxLength={1400}
                      placeholder="Add more information or a question"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                  </label>
                  {replyError && <p className="ec-err" role="alert">{replyError}</p>}
                  <div className="ec-actions">
                    <button type="submit" className="ec-primary" disabled={busy}>
                      Add message
                      <SendHorizontal size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="ec-quiet"
                      disabled={busy}
                      onClick={() => handleStatusToggle('close')}
                    >
                      Close ticket
                    </button>
                  </div>
                </form>
              )}

              {currentTicket.status === 'Closed' && (
                <button
                  type="button"
                  className="ec-secondary"
                  disabled={busy}
                  onClick={() => handleStatusToggle('reopen')}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  Reopen ticket
                </button>
              )}

              <div className="ec-after">
                <button type="button" className="ec-link" style={{ fontSize: 14 }} onClick={() => setView('track')}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  Track another ticket
                </button>
                {currentTicket.kind !== 'grievance' && !currentTicket.childCode && (
                  <button
                    type="button"
                    className="ec-link"
                    style={{ fontSize: 14 }}
                    onClick={() => {
                      setDraft({
                        ...makeEmptyDraft(user),
                        parent: currentTicket.ticketCode,
                        name: currentTicket.name,
                        email: currentTicket.email,
                        role: currentTicket.role,
                        category: currentTicket.category,
                        ref: currentTicket.ref || '',
                        title: currentTicket.title,
                      })
                      setView('grievance')
                      scrollTo(ticketsRef)
                    }}
                  >
                    <Flag size={15} aria-hidden="true" />
                    Escalate to officer
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Contact Details + Grievance Officer */}
        <aside className="ec-directory" id="ec-directory" aria-label="Direct contact details">
          <div className="ec-card">
            <h2>Get in touch</h2>

            <div className="ec-detail">
              <span className="ec-ico">
                <Mail size={20} aria-hidden="true" />
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <h3>Email support</h3>
                <a href={`mailto:${DIRECTORY.support}`}>{DIRECTORY.support}</a>
              </div>
              <button
                type="button"
                className="ec-circle-sm"
                aria-label="Copy support email"
                onClick={() => copyText(DIRECTORY.support, 'Support email copied.')}
              >
                <ClipboardCopy size={16} />
              </button>
            </div>

            <div className="ec-detail">
              <span className="ec-ico green">
                <Clock3 size={20} aria-hidden="true" />
              </span>
              <div>
                <h3>Working hours</h3>
                <p>
                  {DIRECTORY.days} · {DIRECTORY.hours}
                </p>
                <p>Closed on Saturday and Sunday</p>
              </div>
            </div>

            <div className="ec-detail">
              <span className="ec-ico amber">
                <Building2 size={20} aria-hidden="true" />
              </span>
              <div>
                <h3>Registered office</h3>
                <p>Saharanpur, Uttar Pradesh, India</p>
                <button
                  type="button"
                  className="ec-link"
                  style={{ fontSize: 14, marginTop: 6 }}
                  onClick={() => scrollTo(companyRef)}
                >
                  View company details
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="ec-escalation" id="ec-grievance">
            <img src="/contact/shield.png" alt="" draggable="false" />
            <span className="ec-eyeline">Formal complaints</span>
            <h2>{DIRECTORY.grievance.title}</h2>
            <p>
              For an unresolved issue, a privacy concern or a complaint about a seller, contact our officer directly.
            </p>
            <strong className="ec-person">{DIRECTORY.grievance.name}</strong>
            <div className="ec-officer-line">
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${DIRECTORY.grievance.email}`}>{DIRECTORY.grievance.email}</a>
            </div>
            <div className="ec-officer-line">
              <Smartphone size={16} aria-hidden="true" />
              <a href={`tel:${DIRECTORY.grievance.phone.replaceAll(' ', '')}`}>{DIRECTORY.grievance.phone}</a>
            </div>
            <div className="ec-officer-line">
              <Clock3 size={16} aria-hidden="true" />
              <span>Mon–Fri · {DIRECTORY.hours}</span>
            </div>
            <button
              type="button"
              className="ec-secondary"
              onClick={() => {
                setView('grievance')
                setFormError('')
                scrollTo(ticketsRef)
              }}
            >
              File a grievance
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>

      {/* Company Details Card */}
      <section ref={companyRef} className="ec-company" id="ec-company" aria-labelledby="ec-company-title">
        <div className="ec-company-main">
          <div className="ec-company-media">
            <img src="/contact/company.webp" alt="" draggable="false" />
            <span className="ec-caption">Illustration</span>
          </div>
          <div className="ec-company-info">
            <span className="ec-eyeline">Company details</span>
            <h2 id="ec-company-title">{DIRECTORY.entity}</h2>
            <p style={{ fontSize: 15 }}>Operator of EarlyStage.in</p>

            <dl className="ec-dl">
              <div>
                <dt>Corporate Identity Number (CIN)</dt>
                <dd>
                  {DIRECTORY.cin}
                  <button
                    type="button"
                    className="ec-circle-sm"
                    aria-label="Copy CIN"
                    onClick={() => copyText(DIRECTORY.cin, 'CIN copied.')}
                  >
                    <ClipboardCopy size={15} />
                  </button>
                </dd>
              </div>
              <div>
                <dt>Incorporated on</dt>
                <dd>{DIRECTORY.incorporated}</dd>
              </div>
              <div>
                <dt>Registrar of Companies</dt>
                <dd>{DIRECTORY.registrar}</dd>
              </div>
              <div>
                <dt>Registration number</dt>
                <dd>{DIRECTORY.registration}</dd>
              </div>
            </dl>

            <h3>Registered office &amp; correspondence</h3>
            <address>{DIRECTORY.office}</address>
            <div className="ec-actions">
              <button
                type="button"
                className="ec-link"
                style={{ fontSize: 14 }}
                onClick={() => copyText(DIRECTORY.office, 'Registered address copied.')}
              >
                <ClipboardCopy size={15} aria-hidden="true" />
                Copy address
              </button>
              <a
                className="ec-link"
                style={{ fontSize: 14 }}
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DIRECTORY.office)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Maps
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Searchable FAQs */}
      <section ref={faqsRef} className="ec-faqs" id="ec-faqs" aria-labelledby="ec-faq-title">
        <div className="ec-between ec-faq-head">
          <div>
            <span className="ec-eyeline">Help centre</span>
            <h2 id="ec-faq-title">Frequently asked questions</h2>
          </div>
          <label className="ec-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search FAQs"
              aria-label="Search frequently asked questions"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="ec-filters" role="group" aria-label="Filter FAQs by topic">
          {['All', ...FAQ_GROUPS.map((g) => g[0])].map((grp) => (
            <button
              key={grp}
              type="button"
              className="ec-filter"
              aria-pressed={faqGroup === grp}
              onClick={() => setFaqGroup(grp)}
            >
              {grp}
            </button>
          ))}
        </div>

        {visibleFaqs.length > 0 ? (
          <div className="ec-questions">
            {visibleFaqs.map((item) => (
              <details key={item.q}>
                <summary>
                  <span>{item.q}</span>
                  <Plus size={19} aria-hidden="true" />
                </summary>
                <div>
                  <p>{item.a}</p>
                  {item.action === 'raise' && (
                    <button
                      type="button"
                      className="ec-link"
                      onClick={() => {
                        setView('raise')
                        scrollTo(ticketsRef)
                      }}
                    >
                      {item.label} <ArrowRight size={15} />
                    </button>
                  )}
                  {item.action === 'track' && (
                    <button
                      type="button"
                      className="ec-link"
                      onClick={() => {
                        setView('track')
                        scrollTo(ticketsRef)
                      }}
                    >
                      {item.label} <ArrowRight size={15} />
                    </button>
                  )}
                  {item.action === 'grievance' && (
                    <button
                      type="button"
                      className="ec-link"
                      onClick={() => {
                        setView('grievance')
                        scrollTo(ticketsRef)
                      }}
                    >
                      {item.label} <ArrowRight size={15} />
                    </button>
                  )}
                  {item.action?.startsWith('topic-') && (
                    <button
                      type="button"
                      className="ec-link"
                      onClick={() => openRaiseWithTopic(item.action.slice(6))}
                    >
                      {item.label} <ArrowRight size={15} />
                    </button>
                  )}
                  {item.action === 'link-launch' && (
                    <Link to="/brand/launch" className="ec-link">
                      {item.label} <ArrowRight size={15} />
                    </Link>
                  )}
                  {item.action === 'link-registry' && (
                    <Link to="/registry" className="ec-link">
                      {item.label} <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        ) : (
          <div className="ec-card" style={{ textAlign: 'center', padding: 32 }}>
            No matching answers.{' '}
            <button
              type="button"
              className="ec-link"
              onClick={() => {
                setFaqQuery('')
                setFaqGroup('All')
              }}
            >
              Clear search
            </button>{' '}
            or{' '}
            <button
              type="button"
              className="ec-link"
              onClick={() => {
                setView('raise')
                scrollTo(ticketsRef)
              }}
            >
              raise a ticket
            </button>
            .
          </div>
        )}

        {faqGroup === 'All' && !faqQuery.trim() && (
          <button
            type="button"
            className="ec-secondary ec-more"
            onClick={() => {
              const next = !faqExpanded
              setFaqExpanded(next)
              if (!next) scrollTo(faqsRef)
            }}
          >
            {faqExpanded ? 'Show fewer questions' : `See all ${ALL_QUESTIONS.length} questions`}
            {faqExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>
        )}
      </section>

      {/* Bottom Callout Strip */}
      <section className="ec-extras">
        <img src="/contact/envelope.png" alt="" draggable="false" />
        <div>
          <h2>Still need help?</h2>
          <p>
            Write to <a href={`mailto:${DIRECTORY.support}`}>{DIRECTORY.support}</a> or open a ticket.
          </p>
        </div>
        <button
          type="button"
          className="ec-primary"
          onClick={() => {
            setView('raise')
            scrollTo(ticketsRef)
          }}
        >
          <Ticket size={18} aria-hidden="true" />
          Raise a ticket
        </button>
      </section>

      {/* Email Draft Modal */}
      {emailModalOpen && currentTicket && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ec-email-modal-title"
          onClick={() => setEmailModalOpen(false)}
        >
          <div className="oauth-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 id="ec-email-modal-title" style={{ margin: 0 }}>Review your email</h3>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: 6, borderRadius: '50%' }}
                aria-label="Close"
                onClick={() => setEmailModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--gray)', marginBottom: 12 }}>
              Open your email app to review and send this message to <strong>{emailRecipient}</strong>. Attach files manually if needed.
            </p>
            <textarea
              readOnly
              rows={7}
              value={emailDraftText}
              style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #dce0e6', fontSize: 13, marginBottom: 14 }}
            />
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a
                className="btn btn-sm"
                href={`mailto:${emailRecipient}?subject=${encodeURIComponent(`[${currentTicket.ticketCode}] ${currentTicket.title}`)}&body=${encodeURIComponent(emailDraftText)}`}
              >
                Open email app <ArrowUpRight size={15} />
              </a>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => copyText(emailDraftText, 'Email text copied.')}
              >
                Copy text
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
