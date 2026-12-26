import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/utils';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react';

export function Cart() {
  const { items, updateQuantity, removeFromCart, cartTotal } = useCart();

  if (items.length === 0) {
    return (
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-20 text-center min-h-[60vh] flex flex-col items-center justify-center">
        <h1 className="text-4xl text-brand-black md:text-5xl font-black mb-6 uppercase tracking-wider">Your Cart</h1>
        <p className="text-gray-400 text-[13px] font-bold uppercase tracking-widest mb-8">Your cart is currently empty.</p>
        <Link 
          to="/search" 
          className="bg-brand-black text-white px-8 py-4 text-[11px] font-bold uppercase tracking-widest hover:bg-brand-orange transition-colors inline-flex items-center gap-2"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </main>
    );
  }

  return (
    <main className="cart-page max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 flex-grow">
      <h1 className="text-3xl md:text-4xl font-semibold mb-10 tracking-tight text-brand-black">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-10 lg:gap-14 items-start">
        {/* Cart Items */}
        <div className="flex-1">
          <div className="hidden md:grid grid-cols-[minmax(0,1fr)_120px_110px] gap-6 text-[11px] font-semibold tracking-wide text-slate-500 border-b border-slate-200 pb-4 mb-2">
            <span className="w-1/2">Product</span>
            <span className="w-1/6 text-center">Quantity</span>
            <span className="w-1/6 text-right">Total</span>
          </div>

          <div className="cart-items-list space-y-0">
            {items.map(item => (
               <div key={item.cartId} className="cart-row grid grid-cols-1 sm:grid-cols-[104px_minmax(0,1fr)] lg:grid-cols-[104px_minmax(0,1fr)_110px] gap-4 sm:gap-5 py-6 border-b border-slate-200">
                 <Link to={`/product/${item.id}`} className="w-28 sm:w-full aspect-[3/4] rounded-xl bg-slate-100 overflow-hidden flex-shrink-0">
                   <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover bg-gradient-to-tr from-gray-200 to-gray-300" />
                 </Link>
                 
                 <div className="flex-1 flex flex-col justify-center">
                   <div className="flex justify-between mb-1">
                     <Link to={`/product/${item.id}`} className="font-semibold text-[15px] hover:text-brand-orange transition-colors line-clamp-2">
                       {item.name}
                     </Link>
                     <p className="font-mono text-gray-500 sm:hidden">{formatPrice(item.price * item.quantity)}</p>
                   </div>
                   
                   <p className="text-slate-500 text-[13px] mb-3">Unit price: <span className="font-medium text-slate-700">{formatPrice(item.price)}</span></p>
                   
                   <div className="text-[12px] text-slate-500 space-y-1 mb-4 font-medium">
                     <p>Color: <span className="text-brand-black ml-1">{item.selectedColor}</span></p>
                     <p>Size: <span className="text-brand-black ml-1">{item.selectedSize}</span></p>
                   </div>

                   <div className="mt-auto flex flex-wrap items-center justify-between sm:justify-start gap-5">
                     <div className="cart-quantity flex items-center border-0 bg-slate-100 rounded-full h-10 w-28 overflow-hidden">
                       <button 
                         onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                         className="flex-1 flex justify-center items-center h-full hover:bg-gray-50 transition-colors text-brand-black"
                       >
                         <Minus className="w-3 h-3" />
                       </button>
                       <span className="w-10 text-[12px] text-center font-bold">{item.quantity}</span>
                       <button 
                         onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                         className="flex-1 flex justify-center items-center h-full hover:bg-gray-50 transition-colors text-brand-black"
                       >
                         <Plus className="w-3 h-3" />
                       </button>
                     </div>

                     <button 
                       onClick={() => removeFromCart(item.cartId)}
                       className="text-red-500 hover:text-red-700 transition-colors px-1 py-2 text-[11px] font-medium flex items-center gap-1"
                       aria-label="Remove item"
                     >
                       <Trash2 className="w-3 h-3" /> Remove
                     </button>
                   </div>
                 </div>

                 <div className="hidden lg:flex justify-end items-center font-semibold text-[14px] text-brand-black">
                   {formatPrice(item.price * item.quantity)}
                 </div>
               </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full">
          <div className="cart-summary bg-slate-50 p-6 sm:p-8 sticky top-24 rounded-3xl border border-slate-100">
            <h2 className="font-semibold text-xl tracking-tight mb-6 border-b border-slate-200 pb-4">Order Summary</h2>
            
            <div className="space-y-4 text-[13px] mb-6 pb-6 border-b border-slate-200 font-medium text-slate-500">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-brand-black font-mono">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="flex justify-between items-end mb-8 text-brand-black">
              <span className="text-[13px] font-semibold">Total</span>
              <span className="font-bold font-mono text-xl">{formatPrice(cartTotal)}</span>
            </div>

            <Link 
              to="/checkout"
              className="block w-full py-4 rounded-full bg-black text-white text-center text-[12px] font-semibold tracking-wide hover:bg-slate-800 transition-colors"
            >
              Secure Checkout
            </Link>
            
            <div className="mt-6 pt-6 border-t border-gray-200">
               <p className="text-[10px] text-gray-400 text-center font-bold uppercase tracking-widest leading-relaxed">
                 Secure encrypted checkout.<br/>We accept BKash, Nagad, Mastercard, Visa.
               </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
