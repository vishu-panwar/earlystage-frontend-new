import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createServiceEnquiryApi,
  deleteServiceEnquiryApi,
  fetchSavedServicesApi,
  fetchServiceEnquiriesApi,
  fetchServicesApi,
  toggleSavedServiceApi,
  updateServiceEnquiryApi,
} from '../api/servicesApi'
import { useAuth } from '../hooks/useAuth'
import { useMarketplace } from '../hooks/useMarketplace'
import { FALLBACK_SERVICES } from '../utils/servicesConstants'
import { ServicesContext } from './servicesStore'

const SAVED_KEY = 'earlystage.services.saved.v1'

function loadLocalSaved() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SAVED_KEY) || '[]')
    return Array.isArray(raw) ? raw.map(String) : []
  } catch {
    return []
  }
}

export function ServicesProvider({ children }) {
  const { user } = useAuth()
  const { showToast, backendStatus } = useMarketplace()
  const [services, setServices] = useState(FALLBACK_SERVICES)
  const [savedSlugs, setSavedSlugs] = useState(loadLocalSaved)
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(false)

  const syncServices = useCallback(async () => {
    setLoading(true)
    try {
      const list = await fetchServicesApi()
      if (list.length > 0) setServices(list)
      if (user) {
        const [saved, enq] = await Promise.allSettled([
          fetchSavedServicesApi(),
          fetchServiceEnquiriesApi(),
        ])
        if (saved.status === 'fulfilled') setSavedSlugs(saved.value)
        if (enq.status === 'fulfilled') setEnquiries(enq.value)
      } else {
        setSavedSlugs(loadLocalSaved())
        setEnquiries([])
      }
    } catch {
      // Keep fallback services list
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    let active = true
    fetchServicesApi()
      .then((list) => {
        if (active && list.length > 0) setServices(list)
      })
      .catch(() => {})

    if (user) {
      Promise.allSettled([
        fetchSavedServicesApi(),
        fetchServiceEnquiriesApi(),
      ]).then(([saved, enq]) => {
        if (!active) return
        if (saved.status === 'fulfilled') setSavedSlugs(saved.value)
        if (enq.status === 'fulfilled') setEnquiries(enq.value)
      })
    }

    return () => {
      active = false
    }
  }, [user, backendStatus])

  const isServiceSaved = useCallback(
    (slug) => savedSlugs.includes(String(slug)),
    [savedSlugs]
  )

  const toggleSaveService = useCallback(
    async (slug) => {
      const svc = services.find((s) => s.slug === slug || s.id === slug)
      if (user && backendStatus === 'connected') {
        try {
          const res = await toggleSavedServiceApi(slug)
          setSavedSlugs(res.savedSlugs || [])
          showToast(
            res.saved
              ? `Saved ${svc?.title || 'service'} to your portal`
              : `Removed ${svc?.title || 'service'} from saved`,
            res.saved ? 'success' : 'info'
          )
          return true
        } catch (err) {
          showToast(err.response?.data?.error || 'Could not update saved service.', 'error')
          return false
        }
      }

      // Guest local bookmarking (keep side effects outside state updater for StrictMode)
      const exists = savedSlugs.includes(slug)
      const next = exists ? savedSlugs.filter((s) => s !== slug) : [...savedSlugs, slug]
      setSavedSlugs(next)
      try {
        window.localStorage.setItem(SAVED_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage error
      }
      showToast(
        exists
          ? `Removed ${svc?.title || 'service'} from saved`
          : `Saved ${svc?.title || 'service'}`,
        exists ? 'info' : 'success'
      )
      return true
    },
    [backendStatus, savedSlugs, services, showToast, user]
  )

  const submitEnquiry = useCallback(
    async (payload) => {
      const created = await createServiceEnquiryApi(payload)
      if (user) {
        setEnquiries((prev) => [created, ...prev])
      }
      showToast('Service enquiry submitted! Our team will share a quote soon.', 'success')
      return created
    },
    [showToast, user]
  )

  const updateEnquiry = useCallback(
    async (id, payload) => {
      const updated = await updateServiceEnquiryApi(id, payload)
      setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)))
      showToast('Service enquiry updated.', 'success')
      return updated
    },
    [showToast]
  )

  const deleteEnquiry = useCallback(
    async (id) => {
      await deleteServiceEnquiryApi(id)
      setEnquiries((prev) => prev.filter((e) => e.id !== id))
      showToast('Service request cancelled.', 'info')
    },
    [showToast]
  )

  const value = useMemo(
    () => ({
      services,
      savedSlugs,
      enquiries,
      loading,
      isServiceSaved,
      toggleSaveService,
      submitEnquiry,
      updateEnquiry,
      deleteEnquiry,
      syncServices,
    }),
    [
      services,
      savedSlugs,
      enquiries,
      loading,
      isServiceSaved,
      toggleSaveService,
      submitEnquiry,
      updateEnquiry,
      deleteEnquiry,
      syncServices,
    ]
  )

  return (
    <ServicesContext.Provider value={value}>
      {children}
    </ServicesContext.Provider>
  )
}
