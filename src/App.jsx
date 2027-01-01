import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { MarketplaceProvider } from './context/MarketplaceContext'
import { ServicesProvider } from './context/ServicesContext'
import { AppRoutes } from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MarketplaceProvider>
          <ServicesProvider>
            <CartProvider>
              <AppRoutes />
            </CartProvider>
          </ServicesProvider>
        </MarketplaceProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
