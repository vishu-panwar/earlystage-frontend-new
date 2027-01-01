import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/global.css'
import './styles/components.css'
import './styles/pages.css'
import './styles/auth.css'
import './styles/portal.css'
import './styles/services.css'
import './styles/registry.css'
import './styles/about.css'
import './styles/course.css'
import './styles/brand-map.css'
import './styles/not-found.css'
import './styles/customer-portal.css'
import './styles/brand-portal.css'
import './styles/auth-v2.css'
import './styles/contact.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
