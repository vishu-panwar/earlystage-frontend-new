import { createContext, useContext } from 'react'

export const SiteConfigContext = createContext({
  site: null,
  rules: null,
  auctionRules: null,
  themes: {},
  version: 1,
})

export function useSiteConfig() {
  return useContext(SiteConfigContext)
}
