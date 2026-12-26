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
    <main className="max-w-7xl mx-auto px-4 md:px-8 py-12 lg:py-20 flex-grow">
      <h1 className="text-4xl font-black mb-12 uppercase tracking-widest text-brand-black">Your Cart</h1>

      <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
        {/* Cart Items */}
        <div className="flex-1">
          <div className="hidden md:flex justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 border-b border-gray-100 pb-4 mb-6">
            <span className="w-1/2">Product</span>
            <span className="w-1/6 text-center">Quantity</span>
            <span className="w-1/6 text-right">Total</span>
          </div>

          <div className="space-y-8">
            {items.map(item => (
               <div key={item.cartId} className="flex flex-col sm:flex-row gap-6 border-b border-gray-100 pb-8">
                 <Link to={`/product/${item.id}`} className="w-full sm:w-32 aspect-[3/4] bg-gray-50 overflow-hidden flex-shrink-0">
                   <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover bg-gradient-to-tr from-gray-200 to-gray-300" />
                 </Link>
                 
                 <div className="flex-1 flex flex-col justify-center">
                   <div className="flex justify-between mb-1">
                     <Link to={`/product/${item.id}`} className="font-bold text-[14px] uppercase hover:text-brand-orange transition-colors line-clamp-1">
                       {item.name}
                     </Link>
                     <p className="font-mono text-gray-500 sm:hidden">{formatPrice(item.price * item.quantity)}</p>
                   </div>
                   
                   <p className="text-gray-400 font-mono text-[13px] mb-4">{formatPrice(item.price)}</p>
                   
                   <div className="text-[12px] text-gray-500 space-y-1 mb-6 font-medium">
                     <p>Color: <span className="text-brand-black ml-1">{item.selectedColor}</span></p>
                     <p>Size: <span className="text-brand-black ml-1">{item.selectedSize}</span></p>
                   </div>

                   <div className="mt-auto flex items-center justify-between sm:justify-start gap-8">
                     <div className="flex items-center border border-gray-200 h-10 w-28">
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
                       className="text-gray-400 hover:text-red-500 transition-colors p-2 uppercase text-[10px] font-bold tracking-widest flex items-center gap-1"
                       aria-label="Remove item"
                     >
                       <Trash2 className="w-3 h-3" /> Remove
                     </button>
                   </div>
                 </div>

                 <div className="hidden sm:flex w-1/6 justify-end items-center font-mono text-[14px] text-brand-black">
                   {formatPrice(item.price * item.quantity)}
                 </div>
               </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-96 flex-shrink-0">
          <div className="bg-gray-50 p-8 sticky top-24 border border-gray-100">
            <h2 className="font-black text-xl uppercase tracking-widest mb-6 border-b border-gray-200 pb-4">Order Summary</h2>
            
            <div className="space-y-4 text-[13px] mb-6 pb-6 border-b border-gray-200 font-medium text-gray-500">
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
              <span className="text-[12px] font-bold uppercase tracking-widest">Total</span>
              <span className="font-bold font-mono text-xl">{formatPrice(cartTotal)}</span>
            </div>

            <Link 
              to="/checkout"
              className="block w-full py-4 bg-brand-black text-white text-center text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-brand-orange transition-colors"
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
