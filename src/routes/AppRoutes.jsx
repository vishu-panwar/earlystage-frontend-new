import { Navigate, Route, Routes } from 'react-router-dom'
import { RoleRoute } from '../components/auth/RoleRoute'
import { AdminPortalLayout } from '../components/admin/AdminPortalLayout'
import { BrandPortalLayout } from '../components/brand/BrandPortalLayout'
import { CustomerPortalLayout } from '../components/customer/CustomerPortalLayout'
import { Layout } from '../components/layout/Layout'
import { useAuth } from '../hooks/useAuth'
import { AboutPage } from '../pages/AboutPage'
import { AdminAnalyticsPage } from '../pages/admin/AdminAnalyticsPage'
import { AdminAuctionPage } from '../pages/admin/AdminAuctionPage'
import { AdminBackupsPage } from '../pages/admin/AdminBackupsPage'
import { AdminBillingPage } from '../pages/admin/AdminBillingPage'
import { AdminContentPage } from '../pages/admin/AdminContentPage'
import { AdminCouponsPage } from '../pages/admin/AdminCouponsPage'
import { AdminCoursePage } from '../pages/admin/AdminCoursePage'
import { AdminInventoryPage } from '../pages/admin/AdminInventoryPage'
import { AdminMediaPage } from '../pages/admin/AdminMediaPage'
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage'
import { AdminQueuePage } from '../pages/admin/AdminQueuePage'
import { AdminRegistryPage } from '../pages/admin/AdminRegistryPage'
import { AdminReturnsPage } from '../pages/admin/AdminReturnsPage'
import { AdminServicesPage } from '../pages/admin/AdminServicesPage'
import { AdminSiteControlsPage } from '../pages/admin/AdminSiteControlsPage'
import { AdminStudioPage } from '../pages/admin/AdminStudioPage'
import { AdminSupportPage } from '../pages/admin/AdminSupportPage'
import { AdminTeamPage } from '../pages/admin/AdminTeamPage'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage'
import { AdminWalletsPage } from '../pages/admin/AdminWalletsPage'
import { ApplyPage } from '../pages/ApplyPage'
import { ArchivePage } from '../pages/ArchivePage'
import { AuctionPage } from '../pages/AuctionPage'
import { AuthCallbackPage } from '../pages/AuthCallbackPage'
import { BrandEditorPage } from '../pages/BrandEditorPage'
import { BrandMapPage } from '../pages/BrandMapPage'
import { BrandProfilePage } from '../pages/BrandProfilePage'
import { BrandRegistryPage } from '../pages/BrandRegistryPage'
import { ContactPage } from '../pages/ContactPage'
import { BrandBillingPage } from '../pages/brand/BrandBillingPage'
import { BrandBusinessProfilePage } from '../pages/brand/BrandBusinessProfilePage'
import { BrandLeadsPage } from '../pages/brand/BrandLeadsPage'
import { BrandListingsPage } from '../pages/brand/BrandListingsPage'
import { BrandOrdersPage } from '../pages/brand/BrandOrdersPage'
import { BrandOverviewPage } from '../pages/brand/BrandOverviewPage'
import { BrandSettingsPage } from '../pages/brand/BrandSettingsPage'
import { BrandWalletPage } from '../pages/brand/BrandWalletPage'
import { PortalSettingsPage } from '../pages/brand/PortalSettingsPage'
import { CustomerBillingPage } from '../pages/customer/CustomerBillingPage'
import { CustomerCartPage } from '../pages/customer/CustomerCartPage'
import { CustomerDiscoverPage } from '../pages/customer/CustomerDiscoverPage'
import { CustomerEndingSoonPage } from '../pages/customer/CustomerEndingSoonPage'
import { CustomerOrdersPage } from '../pages/customer/CustomerOrdersPage'
import { CustomerOverviewPage } from '../pages/customer/CustomerOverviewPage'
import { CustomerRequestsPage } from '../pages/customer/CustomerRequestsPage'
import { CustomerSavedPage } from '../pages/customer/CustomerSavedPage'
import { CustomerSettingsPage } from '../pages/customer/CustomerSettingsPage'
import { DiscoverPage } from '../pages/DiscoverPage'
import { EndingSoonPage } from '../pages/EndingSoonPage'
import { HowItWorksPage } from '../pages/HowItWorksPage'
import { LoginPage } from '../pages/LoginPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { PrivacyPage } from '../pages/PrivacyPage'
import { ProductDetailPage } from '../pages/ProductDetailPage'
import { ServicesPage } from '../pages/ServicesPage'
import { PortalHelpCentrePage } from '../pages/shared/PortalHelpCentrePage'
import { PortalServiceRequestsPage } from '../pages/shared/PortalServiceRequestsPage'
import { PortalServicesPage } from '../pages/shared/PortalServicesPage'
import { SignupPage } from '../pages/SignupPage'
import { StartupCoursePage } from '../pages/StartupCoursePage'
import { TermsPage } from '../pages/TermsPage'
import { getPortalHome } from '../utils/portalPaths'

function RoleDashboardRedirect() {
  const { user, authLoading } = useAuth()
  if (authLoading) return null
  if (!user) return <Navigate to="/login" replace />
  if (!user.role) return <Navigate to="/" replace />
  return <Navigate to={getPortalHome(user.role)} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Dedicated Brand Portal (Redesigned Sidebar Shell) */}
      <Route
        path="brand"
        element={
          <RoleRoute allow={['brand', 'admin']}>
            <BrandPortalLayout />
          </RoleRoute>
        }
      >
        <Route index element={<BrandOverviewPage />} />
        <Route path="listings" element={<BrandListingsPage />} />
        <Route path="launch" element={<ApplyPage />} />
        <Route path="registry" element={<BrandEditorPage />} />
        <Route path="auction" element={<AuctionPage />} />
        <Route path="wallet" element={<BrandWalletPage />} />
        <Route path="orders" element={<BrandOrdersPage />} />
        <Route path="leads" element={<BrandLeadsPage />} />
        <Route path="services" element={<PortalServicesPage />} />
        <Route path="service-requests" element={<PortalServiceRequestsPage />} />
        <Route path="profile" element={<BrandBusinessProfilePage />} />
        <Route path="billing" element={<BrandBillingPage />} />
        <Route path="help" element={<PortalHelpCentrePage portal="brand" />} />
        <Route path="settings" element={<BrandSettingsPage />} />
      </Route>

      {/* Dedicated Customer Portal (Redesigned Sidebar Shell) */}
      <Route
        path="customer"
        element={
          <RoleRoute allow={['customer', 'admin']}>
            <CustomerPortalLayout />
          </RoleRoute>
        }
      >
        <Route index element={<CustomerOverviewPage />} />
        <Route path="discover" element={<CustomerDiscoverPage />} />
        <Route path="saved" element={<CustomerSavedPage />} />
        <Route path="ending" element={<CustomerEndingSoonPage />} />
        <Route path="cart" element={<CustomerCartPage />} />
        <Route path="orders" element={<CustomerOrdersPage />} />
        <Route path="requests" element={<CustomerRequestsPage />} />
        <Route path="services" element={<Navigate to="/customer/discover" replace />} />
        <Route path="service-requests" element={<Navigate to="/customer/orders" replace />} />
        <Route path="billing" element={<CustomerBillingPage />} />
        <Route path="help" element={<PortalHelpCentrePage portal="customer" />} />
        <Route path="settings" element={<CustomerSettingsPage />} />
      </Route>

      {/* Dedicated Admin Pro Portal (All old + new MongoDB-backed features) */}
      <Route
        path="admin"
        element={
          <RoleRoute allow={['admin']}>
            <AdminPortalLayout />
          </RoleRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="analytics" element={<AdminAnalyticsPage />} />
        <Route path="studio" element={<AdminStudioPage />} />
        <Route path="content" element={<AdminContentPage />} />
        <Route path="media" element={<AdminMediaPage />} />
        <Route path="coupons" element={<AdminCouponsPage />} />
        <Route path="controls" element={<AdminSiteControlsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="queue" element={<AdminQueuePage mode="queue" />} />
        <Route path="inventory" element={<AdminInventoryPage />} />
        <Route path="listings" element={<AdminQueuePage mode="all" />} />
        <Route path="registry" element={<AdminRegistryPage />} />
        <Route path="auction" element={<AdminAuctionPage />} />
        <Route path="wallets" element={<AdminWalletsPage />} />
        <Route path="orders" element={<BrandOrdersPage adminView />} />
        <Route path="returns" element={<AdminReturnsPage />} />
        <Route path="leads" element={<BrandLeadsPage />} />
        <Route path="services" element={<AdminServicesPage />} />
        <Route path="support" element={<AdminSupportPage />} />
        <Route path="course" element={<AdminCoursePage />} />
        <Route path="billing" element={<AdminBillingPage />} />
        <Route path="team" element={<AdminTeamPage />} />
        <Route path="backups" element={<AdminBackupsPage />} />
        <Route path="settings" element={<PortalSettingsPage />} />
      </Route>

      {/* Public Storefront & Auth Routes */}
      <Route element={<Layout />}>
        <Route index element={<DiscoverPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="auth/callback" element={<AuthCallbackPage />} />
        <Route path="ending" element={<EndingSoonPage />} />
        <Route path="auction" element={<Navigate to="/brand/auction" replace />} />
        <Route path="registry" element={<BrandRegistryPage />} />
        <Route path="brand-map" element={<BrandMapPage />} />
        <Route path="map" element={<Navigate to="/brand-map" replace />} />
        <Route path="registry/create" element={<BrandEditorPage />} />
        <Route path="registry/edit/:id" element={<BrandEditorPage />} />
        <Route path="brands/:slug" element={<BrandProfilePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="course" element={<StartupCoursePage />} />
        <Route path="startup-course" element={<Navigate to="/course" replace />} />
        <Route path="product/:id" element={<ProductDetailPage />} />
        <Route path="preview/:id" element={<ProductDetailPage preview />} />
        <Route path="archive" element={<ArchivePage />} />
        <Route path="how" element={<HowItWorksPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="support" element={<Navigate to="/contact" replace />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="privacy-policy" element={<Navigate to="/privacy" replace />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="terms-of-service" element={<Navigate to="/terms" replace />} />

        {/* Smart legacy route redirects into dedicated portals */}
        <Route path="dashboard" element={<RoleDashboardRedirect />} />
        <Route path="portal" element={<RoleDashboardRedirect />} />
        <Route path="apply" element={<Navigate to="/brand/launch" replace />} />
        <Route path="saved" element={<Navigate to="/customer/saved" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
