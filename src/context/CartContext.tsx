import React, { createContext, useContext, useState } from 'react';
import { Product } from '../data/mockData';

export interface CartItem extends Product {
  cartId: string;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, size: string, color: string, quantity: number) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const addToCart = (product: Product, size: string, color: string, quantity: number) => {
    // Find selected variant for checking stock and price
    const selectedVariant = product.variants?.find(v => 
      (v.color === color || (!v.color && color === 'Default') || !v.color) &&
      (v.size === size || (!v.size && size === 'One Size') || !v.size)
    );

    const variantPrice = selectedVariant?.price_override ?? product.price;
    const variantStock = selectedVariant 
      ? (selectedVariant.stock_quantity ?? selectedVariant.stock ?? 0) 
      : (product.stock ?? 9999); // fallback

    setItems((currentItems) => {
      const existingItemIndex = currentItems.findIndex(
        (item) => item.id === product.id && item.selectedSize === size && item.selectedColor === color
      );

      if (existingItemIndex > -1) {
        const newItems = [...currentItems];
        const newQty = newItems[existingItemIndex].quantity + quantity;
        
        // Ensure we do not exceed variant stock
        if (newQty > variantStock) {
          alert(`Cannot add more. Only ${variantStock} items are available in stock for this variant combination.`);
          newItems[existingItemIndex].quantity = variantStock;
        } else {
          newItems[existingItemIndex].quantity = newQty;
        }
        return newItems;
      }

      // Ensure we do not exceed stock initially
      let initialQty = quantity;
      if (initialQty > variantStock) {
        alert(`Only ${variantStock} items are available in stock for this variant combination.`);
        initialQty = variantStock;
      }

      if (initialQty <= 0) {
        return currentItems;
      }

      const cartId = `${product.id}-${size}-${color}-${Date.now()}`;
      return [...currentItems, { 
        ...product, 
        price: variantPrice, // Apply variant specific price override!
        cartId, 
        quantity: initialQty, 
        selectedSize: size, 
        selectedColor: color 
      }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (cartId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.cartId !== cartId));
  };

  const updateQuantity = (cartId: string, quantity: number) => {
    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.cartId !== cartId) return item;

        const targetQty = Math.max(1, quantity);
        const selectedVariant = item.variants?.find(v => 
          (v.color === item.selectedColor || (!v.color && item.selectedColor === 'Default')) &&
          (v.size === item.selectedSize || (!v.size && item.selectedSize === 'One Size'))
        );

        const variantStock = selectedVariant 
          ? (selectedVariant.stock_quantity ?? selectedVariant.stock ?? 0) 
          : (item.stock ?? 9999);

        if (targetQty > variantStock) {
          alert(`Only ${variantStock} items are available in stock for this variant.`);
          return { ...item, quantity: variantStock };
        }

        return { ...item, quantity: targetQty };
      })
    );
  };

  const cartTotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartCount = items.reduce((count, item) => count + item.quantity, 0);

  const clearCart = () => {
    setItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
        isCartOpen,
        setIsCartOpen,
        quickViewProduct,
        setQuickViewProduct
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
