import { Link, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingBag, Heart, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export function MobileNav() {
  const { pathname } = useLocation();
  const { cartCount, setIsCartOpen } = useCart();

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 z-50 md:hidden pb-safe mobile-nav">
      <div className="flex justify-between items-center px-6 py-1.5">
        <Link to="/" className={`flex flex-col items-center gap-0.5 ${pathname === '/' ? 'text-brand-orange' : 'text-gray-600'}`}>
          <Home className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-widest leading-none">Shop</span>
        </Link>
        <Link to="/search" className={`flex flex-col items-center gap-0.5 ${pathname === '/search' ? 'text-brand-orange' : 'text-gray-400'}`}>
          <Search className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-widest leading-none">Search</span>
        </Link>
        
        {/* Cart */}
        <Link 
          to="/cart" 
          className={`flex flex-col items-center gap-0.5 hover:text-brand-orange transition-colors relative ${pathname === '/cart' ? 'text-brand-orange' : 'text-gray-400'}`}
        >
          <div className="w-5 h-5 relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[9px] font-bold uppercase tracking-widest leading-none">Cart</span>
        </Link>

        <Link to="/dashboard" className={`flex flex-col items-center gap-0.5 ${pathname === '/dashboard' || pathname === '/login' ? 'text-brand-orange' : 'text-gray-400'}`}>
          <User className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-widest leading-none">Account</span>
        </Link>
      </div>
    </div>
  );
}
