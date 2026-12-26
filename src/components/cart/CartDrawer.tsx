import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/utils';
import { X as XIcon, Minus as MinusIcon, Plus as PlusIcon, ShoppingBag as BagIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, cartTotal } = useCart();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-brand-black/40 backdrop-blur-sm z-50"
            onClick={() => setIsCartOpen(false)}
          />
          
          {/* Drawer */}
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-brand-white shadow-2xl z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-brand-gray">
              <h2 className="font-display font-bold text-xl tracking-tight flex items-center gap-2">
                <BagIcon className="w-5 h-5" /> Your Cart ({items.length})
              </h2>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-brand-gray rounded-full transition-colors"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-brand-gray-dark space-y-4">
                  <BagIcon className="w-16 h-16 opacity-20" />
                  <p>Your cart is empty.</p>
                  <button 
                    onClick={() => { setIsCartOpen(false); navigate('/search'); }}
                    className="mt-4 px-6 py-3 bg-brand-black text-brand-white font-medium rounded-lg hover:bg-brand-orange transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.cartId} className="flex gap-4 pb-6 border-b border-brand-gray last:border-0 last:pb-0">
                    <div className="w-24 h-32 bg-brand-gray rounded-lg overflow-hidden flex-shrink-0">
                      <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between">
                        <Link 
                          to={`/product/${item.id}`} 
                          onClick={() => setIsCartOpen(false)}
                          className="font-display font-medium text-lg leading-tight pr-4 hover:text-brand-orange"
                        >
                          {item.name}
                        </Link>
                        <button 
                          onClick={() => removeFromCart(item.cartId)}
                          className="text-brand-gray-dark hover:text-red-500 transition-colors"
                        >
                          <XIcon className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="text-sm text-brand-gray-dark mt-1 space-y-0.5">
                        <p>Size: {item.selectedSize}</p>
                        <p>Color: {item.selectedColor}</p>
                      </div>

                      <div className="mt-auto flex items-end justify-between">
                        <div className="flex items-center border border-brand-gray rounded-lg">
                          <button 
                            onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                            className="p-2 hover:bg-brand-gray text-brand-black transition-colors rounded-l-lg"
                          >
                            <MinusIcon className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                            className="p-2 hover:bg-brand-gray text-brand-black transition-colors rounded-r-lg"
                          >
                            <PlusIcon className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="font-semibold">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-brand-gray p-6 bg-brand-gray/30">
                <div className="flex justify-between mb-4 text-lg font-display font-bold">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                <p className="text-sm text-brand-gray-dark mb-6">
                  Shipping and taxes calculated at checkout.
                </p>
                <button 
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('/cart');
                  }}
                  className="w-full py-4 bg-brand-orange text-brand-white font-bold uppercase tracking-wider rounded-lg hover:bg-brand-black transition-colors shadow-lg shadow-brand-orange/20"
                >
                  Checkout NOW
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
