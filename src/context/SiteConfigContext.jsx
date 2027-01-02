import { useEffect, useMemo, useState } from 'react'
import { fetchPublicSiteConfigApi } from '../api/adminProApi'
import { SiteConfigContext } from './siteConfigStore'

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState({
    site: null,
    rules: null,
    auctionRules: null,
    themes: {},
    version: 1,
  })

  useEffect(() => {
    let active = true
    fetchPublicSiteConfigApi()
      .then((res) => {
        if (!active || !res) return
        setConfig({
          site: res.site || null,
          rules: res.rules || null,
          auctionRules: res.auctionRules || null,
          themes: res.themes || {},
          version: res.version || 1,
        })
        if (res.site?.seo) {
          document.title = res.site.seo
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => config, [config])

  return (
    <SiteConfigContext.Provider value={value}>
      {children}
    </SiteConfigContext.Provider>
  )
}
