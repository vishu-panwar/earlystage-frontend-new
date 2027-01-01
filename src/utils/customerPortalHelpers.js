import { safeURL } from './helpers'

export function resolveDropImage(product) {
  const raw = product?.photo || product?.image || ''
  if (!raw) return ''
  if (/^\/(drops|registry|services|course|customer)\/[a-z0-9._/-]+$/i.test(raw)) {
    return raw
  }
  return safeURL(raw)
}

export function getInitials(name = 'User') {
  return String(name || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((t) => Array.from(t)[0] || '')
    .join('')
    .toUpperCase() || 'U'
}

export function formatDateIN(value, includeYear = false) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    ...(includeYear ? { year: 'numeric' } : {}),
    timeZone: 'Asia/Kolkata',
  })
}

export function formatTimeIST(value) {
  if (!value) return ''
  return (
    new Date(value)
      .toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata',
      })
      .toUpperCase() + ' IST'
  )
}

export function getChipTone(status) {
  if (['Placed', 'Confirmed', 'In Progress', 'Shipped', 'In transit', 'New', 'Submitted', 'In Review'].includes(status)) {
    return 'blue'
  }
  if (['Closed', 'Cancelled', 'withdrawn'].includes(status)) {
    return 'gray'
  }
  if (['Best value', 'Pending', 'Popular'].includes(status)) {
    return 'gold'
  }
  if (['Rejected', 'Declined', 'Breach'].includes(status)) {
    return 'red'
  }
  return ''
}

export function formatClockParts(nowMs) {
  const nowSec = Math.floor((nowMs / 1000 + 19800) % 86400)
  const live = nowSec >= 9 * 3600 && nowSec < 16 * 3600
  const target = (nowSec < 9 * 3600 ? 9 : live ? 16 : 33) * 3600 - nowSec
  const h = String(Math.floor(target / 3600)).padStart(2, '0')
  const m = String(Math.floor(target / 60) % 60).padStart(2, '0')
  const s = String(target % 60).padStart(2, '0')
  return { live, text: `${live ? 'Closes in' : 'Opens in'}`, time: `${h}:${m}:${s}` }
}

export function downloadTextFile(filename, content, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

export function downloadOrderReceipt(order) {
  const lines = (order.items || []).map(
    (it) => `${it.title} (${it.brandName || order.brandName}) x ${it.quantity}   Rs.${Number(it.lineTotal).toLocaleString('en-IN')}`
  )
  const shippingAddr = [order.shipping?.address, order.shipping?.city, order.shipping?.pincode]
    .filter(Boolean)
    .join(', ')
  downloadTextFile(
    `EarlyStage-${order.orderCode || order.id}.txt`,
    [
      'EarlyStage.in',
      `Order Receipt #${order.orderCode || order.id}`,
      formatDateIN(order.createdAt || order.createdAtMs, true),
      '',
      `Brand: ${order.brandName || 'EarlyStage Brand'}`,
      `Customer: ${order.shipping?.fullName || order.customerName || ''}`,
      shippingAddr ? `Address: ${shippingAddr}` : '',
      order.shipping?.phone ? `Phone: ${order.shipping.phone}` : '',
      '',
      ...lines,
      '',
      `Subtotal: Rs.${Number(order.subtotal || 0).toLocaleString('en-IN')}`,
      Number(order.taxAmount) > 0
        ? `GST (${order.taxRate}% ${order.taxInclusive ? 'incl.' : 'excl.'}): Rs.${Number(order.taxAmount).toLocaleString('en-IN')}`
        : '',
      `Shipping: Rs.${Number(order.shippingFee || 0).toLocaleString('en-IN')}`,
      'EarlyStage Platform Fee: Rs.0 (0% Commission)',
      `Total: Rs.${Number(order.total || 0).toLocaleString('en-IN')}`,
      `Payment: ${order.paymentMode || 'Demo Order'}`,
      `Status: ${order.status}`,
      '',
      'Demo order record — no payment was charged by EarlyStage.in.',
    ]
      .filter(Boolean)
      .join('\n')
  )
}

export function downloadInvoiceReceipt(invoice, details) {
  downloadTextFile(
    `EarlyStage-${invoice.invoiceCode || invoice.id}.txt`,
    [
      'EarlyStage.in',
      `Invoice Receipt #${invoice.invoiceCode || invoice.id}`,
      formatDateIN(invoice.paidAt, true),
      '',
      `Billed to: ${details?.legalName || 'Customer'}`,
      details?.email ? `Email: ${details.email}` : '',
      [details?.address, details?.city, details?.state, details?.pincode].filter(Boolean).join(', '),
      '',
      invoice.description || 'EarlyStage Plus Membership',
      `Subtotal: Rs.${Number(invoice.subtotal || 0).toLocaleString('en-IN')}`,
      Number(invoice.gstAmount) > 0 ? `GST (18% incl.): Rs.${Number(invoice.gstAmount).toLocaleString('en-IN')}` : '',
      `Total: Rs.${Number(invoice.total || 0).toLocaleString('en-IN')}`,
      `Method: ${invoice.paymentMethodLabel || 'Demo method'}`,
      `Status: ${invoice.status}`,
      '',
      'Demo billing receipt — no real money was charged.',
    ]
      .filter(Boolean)
      .join('\n')
  )
}

export function getAlertPrefsKey(userId) {
  return `es.cp.alerts.${userId || 'anon'}`
}

export function getReadAlertsKey(userId) {
  return `es.cp.readAlerts.${userId || 'anon'}`
}

export function loadJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function saveJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage errors
  }
}
