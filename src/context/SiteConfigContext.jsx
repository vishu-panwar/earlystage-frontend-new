import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchPublicSiteConfigApi } from '../api/adminProApi'
import { SiteConfigContext } from './siteConfigStore'

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState({
    site: null,
    rules: null,
    auctionRules: null,
    clockControl: { mode: 'live', offsetMs: 0, preset: 'live' },
    themes: {},
    version: 1,
  })

  const refreshSiteConfig = useCallback(() => {
    return fetchPublicSiteConfigApi()
      .then((res) => {
        if (!res) return
        setConfig({
          site: res.site || null,
          rules: res.rules || null,
          auctionRules: res.auctionRules || null,
          clockControl: res.clockControl || { mode: 'live', offsetMs: 0, preset: 'live' },
          themes: res.themes || {},
          version: res.version || 1,
        })
        if (res.site?.seo) {
          document.title = res.site.seo
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    refreshSiteConfig()
  }, [refreshSiteConfig])

  const value = useMemo(
    () => ({ ...config, refreshSiteConfig }),
    [config, refreshSiteConfig]
  )

  return (
    <SiteConfigContext.Provider value={value}>
      {children}
    </SiteConfigContext.Provider>
  )
}
