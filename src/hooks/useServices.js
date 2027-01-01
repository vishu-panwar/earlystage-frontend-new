import { useContext } from 'react'
import { ServicesContext } from '../context/servicesStore'

export function useServices() {
  const ctx = useContext(ServicesContext)
  if (!ctx) {
    throw new Error('useServices must be used inside ServicesProvider')
  }
  return ctx
}
