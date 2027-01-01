import { ArrowRight, Lock, Mail, ShieldCheck, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'

const SECTIONS = [
  {
    title: '1. Who we are',
    body: [
      'EarlyStage.in is operated by Gharbazaar Private Limited (CIN: U68100UP2026PTC240523), registered at BP75, Bharampuri Colony, near Govt. ITI, Delhi Road, Saharanpur Kutchery, Saharanpur, Uttar Pradesh 247001, India.',
      'This Privacy Policy explains how we collect, use, store, protect, and delete your personal data in accordance with India’s Digital Personal Data Protection Act, 2023 (DPDP Act) and applicable Indian IT rules.',
    ],
  },
  {
    title: '2. Data we collect',
    list: [
      'Account information: Full name, email address, hashed password (never stored in plaintext), chosen portal role (Brand / Founder or Customer), and email verification status.',
      'Google Sign-In data: When you choose “Continue with Google”, we request only basic non-sensitive profile scopes (openid, email, profile) — your name, verified email address, Google account identifier, and profile photo URL.',
      'Security & session activity: Browser/OS type, login timestamp, and approximate location/IP metadata for security alerts, device login history, and fraud prevention.',
      'Marketplace & portal activity: Saved brands, cart items, orders and delivery details, lead/interest notes, brand submissions, auction bids, token wallet ledger, billing profile/GST details, and service/course enquiries.',
      'Brand compliance & integration settings: Business registrations (GSTIN, Udyam, DPIIT, FSSAI, Trademark) that brands choose to publish, plus optional shipping API keys encrypted at rest with AES-256-GCM.',
      'Support & grievance requests: Ticket details, follow-up messages, and optional redacted attachments (PNG, JPEG, WebP, or PDF up to 2 MB each).',
    ],
  },
  {
    title: '3. How we use your data',
    list: [
      'Authenticate your account, send one-time verification codes (OTPs), deliver welcome/login/password-reset security emails, and route you to your Brand, Customer, or Admin portal.',
      'Display public Brand Registry pages, process customer orders directly with the selling brand (0% platform commission), operate the daily 20-slot auction, and provide customer support.',
      'Protect the platform from spam, automated bots, unauthorized access, payment abuse, and policy violations.',
      'Maintain statutory audit logs and comply with applicable Indian laws.',
    ],
  },
  {
    title: '4. Google API Services limited use',
    body: [
      'Our use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy. We use Google Sign-In data solely to create and authenticate your EarlyStage.in account and display your name/avatar inside your portal. We do not sell Google user data, use it for third-party advertising, or share it with data brokers.',
    ],
  },
  {
    title: '5. How we share data',
    list: [
      'With brands you interact with: When you place an order or send an interest note to a brand, that brand receives the necessary contact/delivery details to fulfill your request directly.',
      'Service providers: We rely on trusted infrastructure providers (cloud hosting, MongoDB Atlas database, SMTP email delivery, and optional bot protection) bound by confidentiality obligations.',
      'Legal obligations: We may disclose limited information when required by law, court order, or valid government authority.',
      'We never sell your personal data to advertisers or third-party marketers.',
    ],
  },
  {
    title: '6. Security safeguards',
    list: [
      'Passwords hashed using salted scrypt; 6-digit OTPs stored as HMAC-SHA256 hashes with 10-minute automatic expiry and single-use atomic consumption.',
      'Encrypted transport over HTTPS (TLS) with strict HTTP security headers (HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy).',
      'Courier/shipping API keys supplied by brands are encrypted at rest using AES-256-GCM; raw secret keys are never exposed to browsers.',
      'Role-based access control (RBAC), audited PII reveals inside the Admin Portal, CSRF protection, rate limiting, and brute-force lockouts.',
    ],
  },
  {
    title: '7. Cookies & local storage',
    body: [
      'We use essential authentication cookies and minimal browser storage solely to keep you signed in, preserve your session preferences, and protect OAuth sign-in flows against cross-site request forgery. We do not run invasive cross-site ad trackers.',
    ],
  },
  {
    title: '8. Your rights under the DPDP Act, 2023',
    list: [
      'Right to Access & Portability (Sec. 11): Export a copy of your personal data anytime from your portal Settings.',
      'Right to Correction (Sec. 12): Update your display name and profile information directly from Settings.',
      'Right to Erasure & Consent Withdrawal (Sec. 12): Submit an account erasure request inside Settings or via our Contact page. Personal identifiers and encrypted integration keys are permanently scrubbed or anonymized upon fulfillment, subject to statutory retention obligations.',
      'Right of Grievance Redressal (Sec. 13): Raise privacy complaints directly with our Grievance Officer below.',
    ],
  },
  {
    title: '9. Data retention & children’s privacy',
    body: [
      'We retain account data while your account remains active and delete or anonymize data when no longer required for the stated purpose or legal record-keeping. EarlyStage.in is intended for users aged 18 and above; we do not knowingly collect personal data from children.',
    ],
  },
  {
    title: '10. Changes to this policy',
    body: [
      'We may update this Privacy Policy as EarlyStage.in adds new features or as Indian regulations evolve. Material updates will be reflected by updating the effective date on this page.',
    ],
  },
]

export function PrivacyPage() {
  return (
    <div className="anim-in" style={{ maxWidth: 920, margin: '0 auto', paddingBottom: 56 }}>
      <div className="page-head">
        <span className="kicker">
          <ShieldCheck size={14} aria-hidden="true" />
          DPDP Act, 2023 · Privacy Policy
        </span>
        <h1>Privacy Policy</h1>
        <p>
          Effective date: 1 January 2027 · Operated by{' '}
          <strong>Gharbazaar Private Limited</strong> (EarlyStage.in).
        </p>
      </div>

      <section className="panel prose-panel" style={{ display: 'grid', gap: 22 }}>
        <div
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            padding: '14px 16px',
            borderRadius: 14,
            background: '#eef4ff',
            color: '#1f3e78',
            fontSize: 14,
          }}
        >
          <Lock size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>
            We collect only the minimum data needed to run your EarlyStage.in
            account, portals, and marketplace orders. We never sell your
            personal information or Google Sign-In profile data.
          </span>
        </div>

        {SECTIONS.map((sec) => (
          <div key={sec.title} style={{ display: 'grid', gap: 8 }}>
            <h2 style={{ fontSize: 20, margin: 0 }}>{sec.title}</h2>
            {sec.body?.map((p) => (
              <p key={p} style={{ margin: 0, lineHeight: 1.7 }}>
                {p}
              </p>
            ))}
            {sec.list && (
              <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, lineHeight: 1.65 }}>
                {sec.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}

        <div
          style={{
            padding: '18px 20px',
            borderRadius: 16,
            border: '1px solid var(--line)',
            background: '#faf9f5',
            display: 'grid',
            gap: 6,
          }}
        >
          <h2 style={{ fontSize: 19, margin: 0 }}>11. Grievance Officer &amp; Privacy Contact</h2>
          <p style={{ margin: 0 }}>
            <strong>Vishu Panwar</strong> — Grievance Officer, Gharbazaar Private Limited
          </p>
          <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Mail size={15} aria-hidden="true" />
            <a href="mailto:vishupanwar00011@gmail.com">vishupanwar00011@gmail.com</a>
            <span>·</span>
            <Smartphone size={15} aria-hidden="true" />
            <a href="tel:+918171864219">+91 81718 64219</a>
            <span>· Mon–Fri, 10 am – 6 pm IST</span>
          </p>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--gray)' }}>
            General support: <a href="mailto:earlystage.in@gmail.com">earlystage.in@gmail.com</a> ·
            BP75, Bharampuri Colony, near Govt. ITI, Delhi Road, Saharanpur Kutchery, Saharanpur, Uttar Pradesh 247001, India.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/terms" className="btn btn-sm">
            Read Terms of Service <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/contact" className="btn btn-secondary btn-sm">
            Contact &amp; Privacy Requests
          </Link>
        </div>
      </section>
    </div>
  )
}
