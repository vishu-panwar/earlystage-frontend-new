import { useContext } from 'react'
import { MarketplaceContext } from '../context/marketplaceStore'

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext)
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider')
  }
  return ctx
}
