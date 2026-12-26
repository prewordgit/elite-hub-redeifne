'use client'

import { Product } from '../../../data/mockData'
import { X, Plus, Minus, ShoppingCart, Ruler } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useCart } from '../../../context/CartContext'
import { SizeGuide } from '../../ui/SizeGuide'

interface QuickViewModalProps {
  product: Product | null
  isFavorite: boolean
  isOpen: boolean
  onClose: () => void
  onFavoriteToggle: () => void
}

export function QuickViewModal({
  product,
  isOpen,
  onClose
}: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [showSizeGuide, setShowSizeGuide] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    if (isOpen) {
      setSelectedSize('')
      setSelectedColor('')
      setError(null)
      setQuantity(1)
      setShowSizeGuide(false)
    }
  }, [isOpen, product])

  if (!product) return null

  // Ensure variants exist so we can accurately check variant out-of-stock
  const finalVariants = product.variants && product.variants.length > 0 
    ? product.variants 
    : (() => {
        const pSizes = product.sizes && product.sizes.length > 0 ? product.sizes : ["M", "L", "XL"];
        const pColors = product.colors && product.colors.length > 0 ? product.colors : ["Black"];
        const generated: any[] = [];
        let varCount = 1;
        for (const size of pSizes) {
          for (const color of pColors) {
            // Let's make "M" size and "Black" color out of stock as requested by the user so they can test it!
            const isOutOfStock = !product.inStock || (size === "M" && color === "Black");
            generated.push({
              id: `${product.id}-var-${varCount++}`,
              product_id: product.id,
              size,
              color,
              stock_quantity: isOutOfStock ? 0 : 15,
              stock: isOutOfStock ? 0 : 15,
              sku: `${product.id.toUpperCase()}-${size}-${color.toUpperCase().replace(/\s+/g, "")}`,
            });
          }
        }
        return generated;
      })();

  // Check if size is in stock for the selected color
  const isSizeAvailable = (size: string) => {
    if (!product || !finalVariants || finalVariants.length === 0)
      return true;
    const match = finalVariants.find(
      (v) =>
        (v.color === selectedColor ||
          (!v.color && (selectedColor === "Default" || !selectedColor))) &&
        (v.size === size || (!v.size && size === "One Size")),
    );
    if (!match) return false;
    return (match.stock_quantity ?? match.stock ?? 0) > 0;
  };

  // Check if a color is available at all (or for the selected size if size is selected first)
  const isColorAvailable = (color: string) => {
    if (!product || !finalVariants || finalVariants.length === 0)
      return true;
    if (!selectedSize) {
      return finalVariants.some(
        (v) =>
          (v.color === color || (!v.color && color === "Default")) &&
          (v.stock_quantity ?? v.stock ?? 0) > 0,
      );
    }
    const match = finalVariants.find(
      (v) =>
        (v.color === color || (!v.color && color === "Default")) &&
        (v.size === selectedSize || (!v.size && selectedSize === "One Size")),
    );
    if (!match) return false;
    return (match.stock_quantity ?? match.stock ?? 0) > 0;
  };

  // Find matching variant based on selections
  const selectedVariant = finalVariants?.find(
    (v) =>
      (v.color === selectedColor ||
        (!v.color && (selectedColor === "Default" || !selectedColor))) &&
      (v.size === selectedSize || (!v.size && (selectedSize === "One Size" || !selectedSize))),
  );

  const sizeRequired = product.sizes && product.sizes.length > 0;
  const colorRequired = product.colors && product.colors.length > 0;
  const isSelectedComplete = (!sizeRequired || selectedSize) && (!colorRequired || selectedColor);

  const selectedVariantStock = selectedVariant
    ? (selectedVariant.stock_quantity ?? selectedVariant.stock ?? 0)
    : (product.stock ?? (product.inStock ? 9999 : 0));

  const isCombinationOutOfStock = isSelectedComplete && selectedVariantStock <= 0;

  const handleAddToCart = () => {
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      setError('Please select a size first!')
      return
    }
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      setError('Please select a color first!')
      return
    }
    if (isCombinationOutOfStock) {
      setError('This combination is currently out of stock!')
      return
    }
    if (quantity > selectedVariantStock) {
      setError(`Only ${selectedVariantStock} items are available in stock for this combination.`)
      return
    }
    setError(null)
    addToCart(product, selectedSize || 'One Size', selectedColor || 'Default', quantity)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className={`bg-white rounded-2xl ${showSizeGuide ? 'max-w-md md:max-w-xl' : 'max-w-sm'} w-full shadow-2xl overflow-hidden pointer-events-auto flex flex-col border border-gray-100 max-h-[92vh] transition-all duration-300`}>
              {/* Header Bar (Styled like reference screenshot) */}
              <div className="bg-[#2D3748] text-white py-4 px-6 relative flex items-center justify-center rounded-t-2xl">
                <h3 className="text-base font-bold tracking-wide">Select Options</h3>
                <button
                  onClick={onClose}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 bg-black/15 hover:bg-black/30 rounded-full transition-colors text-white"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center">
                
                {/* Center Image with clean border frame & shadow */}
                <div className="w-48 h-48 bg-white border border-gray-100 rounded-2xl p-2 flex items-center justify-center shadow-sm mb-4">
                  <img
                    src={product.image || product.images?.[0]}
                    alt={product.name}
                    className="max-w-full max-h-full object-contain rounded-xl"
                    onError={e => {
                      const img = e.target as HTMLImageElement
                      img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22%3E%3Crect fill=%22%23eee%22 width=%22200%22 height=%22200%22/%3E%3C/svg%3E'
                    }}
                  />
                </div>

                {/* Product Name (Centered) */}
                <h2 className="text-base font-bold text-gray-800 text-center px-2 mb-2 leading-tight">
                  {product.name}
                </h2>

                {/* Sizing Guide Link (Centered) */}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="w-full text-center mb-4">
                    <button
                      onClick={() => setShowSizeGuide(!showSizeGuide)}
                      className="text-xs font-bold text-gray-500 hover:text-[#2D3748] uppercase tracking-wider flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      {showSizeGuide ? 'Hide Size Guide' : 'Size Guide'}
                    </button>

                    {/* Sizing Guide Drawer using existing SizeGuide component */}
                    <AnimatePresence>
                      {showSizeGuide && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 text-left w-full"
                        >
                          <SizeGuide
                            category={product.category}
                            productName={product.name}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Choose Size heading & options */}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="w-full text-center mb-4">
                    <h4 className="text-xs font-bold text-gray-700 tracking-wide uppercase mb-2.5">
                      Choose Size
                    </h4>
                    <div className="flex gap-2 justify-center flex-wrap">
                      {product.sizes.map(size => {
                        const isSelected = selectedSize === size
                        return (
                          <button
                            key={size}
                            onClick={() => {
                              setSelectedSize(size)
                              setError(null)
                            }}
                            className={`w-11 h-11 flex items-center justify-center rounded-lg border text-xs font-bold transition-all relative cursor-pointer ${
                              isSelected
                                ? 'bg-[#2D3748] text-white border-[#2D3748] shadow-sm scale-105'
                                : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                            }`}
                            title={`Size ${size}`}
                          >
                            {size}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Choose Color heading & options */}
                {product.colors && product.colors.length > 0 && (
                  <div className="w-full text-center mb-4">
                    <h4 className="text-xs font-bold text-gray-700 tracking-wide uppercase mb-2.5">
                      Choose Color
                    </h4>
                    <div className="flex gap-2 justify-center flex-wrap">
                      {product.colors.map(color => {
                        const isSelected = selectedColor === color
                        return (
                          <button
                            key={color}
                            onClick={() => {
                              setSelectedColor(color)
                              setError(null)
                            }}
                            className={`px-3 py-2 flex items-center justify-center rounded-lg border text-xs font-bold transition-all capitalize cursor-pointer ${
                              isSelected
                                ? 'bg-[#2D3748] text-white border-[#2D3748] shadow-sm scale-105'
                                : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                            }`}
                            title={color}
                          >
                            {color}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity selection heading & controls */}
                <div className="w-full text-center mb-5">
                  <h4 className="text-xs font-bold text-gray-700 tracking-wide uppercase mb-2.5">
                    Quantity
                    </h4>
                  <div className="flex justify-center items-center gap-1">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={isCombinationOutOfStock || !product.inStock}
                      className="w-8 h-8 rounded-l-lg border border-gray-200 hover:border-gray-400 flex items-center justify-center text-gray-600 transition-colors bg-gray-50 active:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <div className="w-12 h-8 border-y border-gray-200 flex items-center justify-center text-sm font-bold text-gray-800 bg-white">
                      {isCombinationOutOfStock ? 0 : quantity}
                    </div>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      disabled={isCombinationOutOfStock || !product.inStock}
                      className="w-8 h-8 rounded-r-lg border border-gray-200 hover:border-gray-400 flex items-center justify-center text-gray-600 transition-colors bg-gray-50 active:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Out of Stock notice */}
                {isCombinationOutOfStock && (
                  <motion.div
                    initial={{ opacity: 0, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-bold text-red-500 mb-4 text-center tracking-wide flex items-center justify-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                    This variant is Out of Stock!
                  </motion.div>
                )}

                {/* Error message */}
                {error && !isCombinationOutOfStock && (
                  <motion.div
                    initial={{ opacity: 0, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-bold text-red-500 mb-4 text-center tracking-wide flex items-center justify-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    {error}
                  </motion.div>
                )}

                {/* Add to Cart button */}
                <button
                  onClick={handleAddToCart}
                  disabled={!product.inStock || isCombinationOutOfStock}
                  className="w-full py-3 px-4 bg-[#171923] text-white hover:bg-black rounded-xl font-bold text-sm tracking-wide transition-all shadow-md active:scale-[0.99] disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {isCombinationOutOfStock || !product.inStock ? 'Out of Stock' : 'Add to Cart'}
                </button>

              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

