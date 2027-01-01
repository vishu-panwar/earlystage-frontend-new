import { useCallback, useEffect, useMemo, useState } from 'react'
import { commerceApi } from '../api/commerceApi'
import { useAuth } from '../hooks/useAuth'
import { useMarketplace } from '../hooks/useMarketplace'
import { CartContext } from './cartStore'

export function CartProvider({ children }) {
  const { user } = useAuth()
  const { showToast } = useMarketplace()

  const [cartItems, setCartItems] = useState([])
  const [cartSubtotal, setCartSubtotal] = useState(0)
  const [cartTax, setCartTax] = useState(0)
  const [cartShipping, setCartShipping] = useState(0)
  const [cartGrandTotal, setCartGrandTotal] = useState(0)
  const [brandBreakdown, setBrandBreakdown] = useState([])
  const [cartCount, setCartCount] = useState(0)
  const [customerOrders, setCustomerOrders] = useState([])
  const [brandOrders, setBrandOrders] = useState([])
  const [cartLoading, setCartLoading] = useState(false)

  const applyCart = useCallback((data) => {
    setCartItems(data?.items || [])
    setCartSubtotal(Number(data?.subtotal || 0))
    setCartTax(Number(data?.totalTax || 0))
    setCartShipping(Number(data?.totalShipping || 0))
    setCartGrandTotal(Number(data?.grandTotal ?? data?.subtotal ?? 0))
    setBrandBreakdown(data?.brandBreakdown || [])
    setCartCount(Number(data?.count || 0))
  }, [])

  useEffect(() => {
    if (!user) {
      return undefined
    }
    let active = true
    const promises = [commerceApi.getCart(), commerceApi.getMyOrders()]
    const canSeeBrandOrders = user.role === 'brand' || user.role === 'admin'
    if (canSeeBrandOrders) {
      promises.push(commerceApi.getBrandOrders())
    }
    Promise.allSettled(promises).then(([cartRes, myOrdRes, brandOrdRes]) => {
      if (!active) return
      if (cartRes.status === 'fulfilled') applyCart(cartRes.value)
      if (myOrdRes.status === 'fulfilled') setCustomerOrders(myOrdRes.value || [])
      if (brandOrdRes && brandOrdRes.status === 'fulfilled') {
        setBrandOrders(brandOrdRes.value || [])
      }
    })
    return () => {
      active = false
    }
  }, [user, applyCart])

  const refreshCommerce = useCallback(async () => {
    if (!user) {
      applyCart({ items: [], subtotal: 0, count: 0 })
      setCustomerOrders([])
      setBrandOrders([])
      return
    }
    setCartLoading(true)
    try {
      const [cartData, myOrd] = await Promise.all([
        commerceApi.getCart(),
        commerceApi.getMyOrders(),
      ])
      applyCart(cartData)
      setCustomerOrders(myOrd || [])
      if (user.role === 'brand' || user.role === 'admin') {
        const bOrd = await commerceApi.getBrandOrders()
        setBrandOrders(bOrd || [])
      }
    } catch {
      // ignore transient error
    } finally {
      setCartLoading(false)
    }
  }, [user, applyCart])

  const addToCart = useCallback(
    async (payload, label = 'Item') => {
      if (!user) {
        showToast('Please log in to add items to your cart.', 'info')
        return false
      }
      try {
        const data = await commerceApi.addToCart(payload)
        applyCart(data)
        showToast(`${label} added to cart!`, 'success')
        return true
      } catch (err) {
        showToast(err.response?.data?.error || 'Could not add item to cart.', 'error')
        return false
      }
    },
    [user, applyCart, showToast]
  )

  const updateCartQty = useCallback(
    async (id, qty) => {
      try {
        const data = await commerceApi.updateCartQty(id, qty)
        applyCart(data)
      } catch (err) {
        showToast(err.response?.data?.error || 'Could not update quantity.', 'error')
      }
    },
    [applyCart, showToast]
  )

  const removeCartItem = useCallback(
    async (id) => {
      try {
        const data = await commerceApi.removeCartItem(id)
        applyCart(data)
        showToast('Item removed from cart.', 'info')
      } catch (err) {
        showToast(err.response?.data?.error || 'Could not remove item.', 'error')
      }
    },
    [applyCart, showToast]
  )

  const checkout = useCallback(
    async (shipping) => {
      const res = await commerceApi.checkout(shipping)
      applyCart({ items: [], subtotal: 0, count: 0 })
      const created = res.orders || []
      setCustomerOrders((prev) => [...created, ...prev])
      if (user?.role === 'brand' || user?.role === 'admin') {
        commerceApi.getBrandOrders().then(setBrandOrders).catch(() => {})
      }
      showToast(
        created.length > 1
          ? `${created.length} brand orders placed!`
          : 'Order placed successfully!',
        'success'
      )
      return created
    },
    [applyCart, showToast, user?.role]
  )

  const cancelOrder = useCallback(
    async (orderId) => {
      try {
        const updated = await commerceApi.cancelOrder(orderId)
        setCustomerOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
        showToast(`Order ${updated.orderCode} cancelled.`, 'info')
      } catch (err) {
        showToast(err.response?.data?.error || 'Could not cancel order.', 'error')
      }
    },
    [showToast]
  )

  const updateOrderStatus = useCallback(
    async (orderId, status, note = '', trackingNumber = undefined) => {
      try {
        const updated = await commerceApi.updateOrderStatus(orderId, status, note, trackingNumber)
        setBrandOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
        setCustomerOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
        showToast(`Order ${updated.orderCode} updated.`, 'success')
        return updated
      } catch (err) {
        showToast(err.response?.data?.error || 'Could not update order.', 'error')
        return null
      }
    },
    [showToast]
  )

  const isInCart = useCallback(
    (itemKey) => cartItems.some((c) => c.itemKey === itemKey),
    [cartItems]
  )

  const value = useMemo(
    () => ({
      cartItems: user ? cartItems : [],
      cartSubtotal: user ? cartSubtotal : 0,
      cartTax: user ? cartTax : 0,
      cartShipping: user ? cartShipping : 0,
      cartGrandTotal: user ? cartGrandTotal : 0,
      brandBreakdown: user ? brandBreakdown : [],
      cartCount: user ? cartCount : 0,
      customerOrders: user ? customerOrders : [],
      brandOrders: user ? brandOrders : [],
      cartLoading,
      isInCart,
      addToCart,
      updateCartQty,
      removeCartItem,
      checkout,
      cancelOrder,
      updateOrderStatus,
      refreshCommerce,
    }),
    [
      user,
      cartItems,
      cartSubtotal,
      cartTax,
      cartShipping,
      cartGrandTotal,
      brandBreakdown,
      cartCount,
      customerOrders,
      brandOrders,
      cartLoading,
      isInCart,
      addToCart,
      updateCartQty,
      removeCartItem,
      checkout,
      cancelOrder,
      updateOrderStatus,
      refreshCommerce,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
