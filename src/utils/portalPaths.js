export function getPortalHome(role) {
  if (role === 'brand') return '/brand'
  if (role === 'admin') return '/admin'
  if (role === 'customer') return '/customer'
  return '/'
}
