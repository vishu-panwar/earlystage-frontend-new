import { ArrowRight, Mail, Scale, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'

const SECTIONS = [
  {
    title: '1. Acceptance of terms',
    body: [
      'By accessing or using EarlyStage.in (operated by Gharbazaar Private Limited, CIN: U68100UP2026PTC240523), you agree to these Terms of Service and our Privacy Policy. If you do not agree, please discontinue using the platform.',
    ],
  },
  {
    title: '2. Platform role (Zero-Commission Intermediary)',
    body: [
      'EarlyStage.in is a discovery marketplace, permanent Brand Registry, and daily launch showcase connecting Indian emerging brands with early adopters. We charge 0% commission on direct product/service sales made between customers and brands.',
      'Unless explicitly stated for an EarlyStage-operated service (such as bidding tokens, subscriptions, founder growth services, or the Startup Course), EarlyStage.in acts solely as an intermediary under applicable Indian law (including the Consumer Protection (E-Commerce) Rules, 2020) and does not hold inventory, collect customer order funds, or guarantee fulfillment, product quality, or tax compliance on behalf of third-party brands.',
    ],
  },
  {
    title: '3. Accounts, security & role assignment',
    list: [
      'You must be at least 18 years old and provide accurate name and verified email details (via Email OTP or Google Sign-In).',
      'During onboarding you choose a Brand / Founder or Customer portal role. Role changes after assignment require Admin verification.',
      'You are responsible for safeguarding your account credentials, connected Google account, and active sessions. Report unauthorized access immediately via Security settings or Contact & Support.',
    ],
  },
  {
    title: '4. Daily auction & token wallet',
    list: [
      'Each day (9:00 AM – 4:00 PM IST), up to 20 distinct moderator-cleared brands win a 60-day showcase slot in the live feed. Earlier bids win ties.',
      'Bidding uses EarlyStage platform tokens (₹1 = 1 token) held in escrow while a bid is active. Raising a bid locks only the additional difference.',
      'When the auction settles, tokens locked by winning top-20 slots are permanently consumed/expired in exchange for the booked showcase slot. Tokens locked by bids finishing outside the top 20 are released back to the brand’s available wallet balance.',
      'Demo top-ups and demo billing switches are strictly for non-production testing when enabled and hold no cash withdrawal value.',
    ],
  },
  {
    title: '5. Brand listings, registry & seller obligations',
    list: [
      'Published Brand Registry pages are separate from 60-day auction drops and remain owned and maintained by the brand subject to our content standards.',
      'Brands are solely responsible for the accuracy of product descriptions, prices, GST/tax rules, registrations (GSTIN, Udyam, DPIIT, FSSAI, Trademark), return/refund policies, grievance disclosures, direct payment links, and courier/shipping fulfillment.',
      'We may remove, suspend, or decline any listing or registry page that infringes IP rights, misleads consumers, violates Indian law, or fails moderation.',
    ],
  },
  {
    title: '6. Customer orders, payments & returns',
    body: [
      'Orders placed on EarlyStage.in are routed directly to the respective brand. Payments made through a brand’s own Razorpay, Cashfree, PhonePe, Stripe, or UPI link are settled straight to the brand’s account. Cancellations, returns, replacements, refunds, and GST invoices are governed by the selling brand’s disclosed policies.',
    ],
  },
  {
    title: '7. Startup Course, services & subscriptions',
    body: [
      'EarlyStage.in offers paid founder growth services, portal subscription plans, and the Startup Course (with optional separately paid, zero-equity incubation). Scope, timelines, and pricing are confirmed individually before payment.',
    ],
  },
  {
    title: '8. Acceptable use & prohibited conduct',
    list: [
      'No automated scraping, bot flooding, credential stuffing, security scanning, or bypassing authentication, OTP, CSRF, or rate-limit protections.',
      'No uploading unlawful, defamatory, infringing, deceptive, or malicious files (including disguised executable scripts).',
      'No fake reviews, brand impersonation, self-dealing, or manipulation of auction rankings.',
    ],
  },
  {
    title: '9. Intellectual property',
    body: [
      'The EarlyStage.in name, logo, interface design, software, and original artwork belong to Gharbazaar Private Limited. Brands retain ownership of their submitted trademarks, logos, copy, and media while granting EarlyStage.in a non-exclusive license to display and promote them on the platform.',
    ],
  },
  {
    title: '10. Limitation of liability & suspension',
    body: [
      'To the maximum extent permitted by Indian law, EarlyStage.in and Gharbazaar Private Limited are not liable for indirect, incidental, or consequential losses, third-party seller disputes, courier delays, or payment-aggregator outages. We may suspend or terminate accounts that violate these Terms or pose security/fraud risks.',
    ],
  },
  {
    title: '11. Governing law & jurisdiction',
    body: [
      'These Terms are governed by the laws of India. Any dispute arising out of or relating to EarlyStage.in shall be subject to the exclusive jurisdiction of the competent courts in Saharanpur, Uttar Pradesh, India.',
    ],
  },
]

export function TermsPage() {
  return (
    <div className="anim-in" style={{ maxWidth: 920, margin: '0 auto', paddingBottom: 56 }}>
      <div className="page-head">
        <span className="kicker">
          <Scale size={14} aria-hidden="true" />
          Legal · Terms of Service
        </span>
        <h1>Terms of Service</h1>
        <p>
          Effective date: 1 January 2027 · Operated by{' '}
          <strong>Gharbazaar Private Limited</strong> (EarlyStage.in).
        </p>
      </div>

      <section className="panel prose-panel" style={{ display: 'grid', gap: 22 }}>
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
          <h2 style={{ fontSize: 19, margin: 0 }}>12. Contact &amp; Grievance Officer</h2>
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
          <Link to="/privacy" className="btn btn-sm">
            Read Privacy Policy <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/contact" className="btn btn-secondary btn-sm">
            Contact &amp; Support
          </Link>
        </div>
      </section>
    </div>
  )
}
