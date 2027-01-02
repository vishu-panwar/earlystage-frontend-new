import { BrowserRouter } from 'react-router-dom'
import { TestingModePopup } from './components/common/TestingModePopup'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { MarketplaceProvider } from './context/MarketplaceContext'
import { ServicesProvider } from './context/ServicesContext'
import { SiteConfigProvider } from './context/SiteConfigContext'
import { AppRoutes } from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <SiteConfigProvider>
        <AuthProvider>
          <MarketplaceProvider>
            <ServicesProvider>
              <CartProvider>
                <AppRoutes />
                <TestingModePopup />
              </CartProvider>
            </ServicesProvider>
          </MarketplaceProvider>
        </AuthProvider>
      </SiteConfigProvider>
    </BrowserRouter>
  )
}
