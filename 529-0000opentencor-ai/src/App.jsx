import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import AuthGuard from './components/AuthGuard.jsx'
import RoleGuard from './components/RoleGuard.jsx'

// Public pages
import Home from './pages/Home.jsx'
import Marketplace from './pages/Marketplace.jsx'
import RentCompute from './pages/RentCompute.jsx'
import ListYourGPU from './pages/ListYourGPU.jsx'
import Pricing from './pages/Pricing.jsx'
import HowItWorks from './pages/HowItWorks.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import ListingDetail from './pages/ListingDetail.jsx'

// Content / SEO
import Blog from './pages/Blog.jsx'
import Article from './pages/Article.jsx'

// Legal
import PrivacyPolicy from './pages/PrivacyPolicy.jsx'
import TermsOfService from './pages/TermsOfService.jsx'
import Disclaimer from './pages/Disclaimer.jsx'
import CookiePolicy from './pages/CookiePolicy.jsx'
import RefundPolicy from './pages/RefundPolicy.jsx'
import AcceptableUsePolicy from './pages/AcceptableUsePolicy.jsx'

// Auth pages
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'

// Checkout result pages
import CheckoutSuccess from './pages/CheckoutSuccess.jsx'
import CheckoutCancel from './pages/CheckoutCancel.jsx'

// Authenticated pages
import BuyerDashboard from './pages/BuyerDashboard.jsx'
import SellerDashboard from './pages/SellerDashboard.jsx'
import SellerOnboarding from './pages/SellerOnboarding.jsx'
import CreateListing from './pages/CreateListing.jsx'
import EditListing from './pages/EditListing.jsx'

// Admin pages
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminUsers from './pages/AdminUsers.jsx'
import AdminListings from './pages/AdminListings.jsx'
import AdminPayments from './pages/AdminPayments.jsx'
import AdminSupport from './pages/AdminSupport.jsx'

function NotFound() {
  return (
    <section className="section pt-24">
      <div className="container-x max-w-xl text-center">
        <p className="eyebrow mx-auto">404</p>
        <h1 className="mt-4 text-4xl font-extrabold">Page not found</h1>
        <p className="mt-4 text-mist">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <Link to="/" className="btn-primary mt-8">
          Back to home
        </Link>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/listing/:id" element={<ListingDetail />} />
          <Route path="/rent-compute" element={<RentCompute />} />
          <Route path="/list-gpu" element={<ListYourGPU />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Blog / SEO */}
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<Article />} />

          {/* Legal */}
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="/refund" element={<RefundPolicy />} />
          <Route path="/acceptable-use" element={<AcceptableUsePolicy />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />
          <Route path="/checkout/cancel" element={<CheckoutCancel />} />

          {/* Authenticated (any signed-in user) */}
          <Route element={<AuthGuard />}>
            <Route path="/dashboard" element={<BuyerDashboard />} />

            {/* Provider-only */}
            <Route element={<RoleGuard allow={['seller', 'admin']} />}>
              <Route path="/seller" element={<SellerDashboard />} />
              <Route path="/seller/onboarding" element={<SellerOnboarding />} />
              <Route path="/seller/listings/new" element={<CreateListing />} />
              <Route path="/seller/listings/:id/edit" element={<EditListing />} />
            </Route>

            {/* Admin-only */}
            <Route element={<RoleGuard allow={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/listings" element={<AdminListings />} />
              <Route path="/admin/payments" element={<AdminPayments />} />
              <Route path="/admin/support" element={<AdminSupport />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
