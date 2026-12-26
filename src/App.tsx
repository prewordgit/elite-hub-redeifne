import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { CartProvider, useCart } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { MobileNav } from './components/layout/MobileNav';
import { CartDrawer } from './components/cart/CartDrawer';
import { QuickViewModal } from './components/shop/products/QuickViewModal';
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { ProductDetails } from './pages/ProductDetails';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Login } from './pages/Auth';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { FAQ } from './pages/FAQ';
import { ShippingReturns } from './pages/ShippingReturns';
import { TrackOrder } from './pages/TrackOrder';
import { Contact } from './pages/Contact';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Layout() {
  const { quickViewProduct, setQuickViewProduct } = useCart();
  return (
    <div className="min-h-screen flex flex-col relative w-full pb-16 md:pb-0">
      <ScrollToTop />
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <MobileNav />
      <CartDrawer />
      <QuickViewModal
        product={quickViewProduct}
        isFavorite={false}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onFavoriteToggle={() => {}}
      />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <LanguageProvider>
        <CartProvider>
          <Routes>
            {/* Main Layout containing Header and Footer */}
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Shop />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Login />} />
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/wishlist" element={<UserDashboard initialTab="wishlist" />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/shipping" element={<ShippingReturns />} />
              <Route path="/track-order" element={<TrackOrder />} />
              <Route path="/contact" element={<Contact />} />
              {/* Fallback */}
              <Route path="*" element={<Home />} />
            </Route>
            
            {/* Full Screen Layouts without standard Header/Footer */}
            <Route path="/checkout" element={<><ScrollToTop /><Checkout /></>} />
            <Route path="/admin" element={<><ScrollToTop /><AdminDashboard /></>} />
          </Routes>
        </CartProvider>
      </LanguageProvider>
    </Router>
  );
}


