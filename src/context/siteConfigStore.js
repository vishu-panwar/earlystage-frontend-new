import { createContext, useContext } from 'react'

export const SiteConfigContext = createContext({
  site: null,
  rules: null,
  auctionRules: null,
  clockControl: { mode: 'live', offsetMs: 0, preset: 'live' },
  themes: {},
  version: 1,
  refreshSiteConfig: () => Promise.resolve(),
})

export function useSiteConfig() {
  return useContext(SiteConfigContext)
}
