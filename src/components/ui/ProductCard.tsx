import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Product } from '../../data/mockData';
import { Heart, ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/utils';

export function ProductCard({ product }: { product: Product; key?: React.Key }) {
  const { addToCart, setQuickViewProduct } = useCart();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false); // Local state for demo purposes

  const discountPercent = product.discount || 0;
  const currentImage = product.images?.[currentImageIndex] || product.image;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    // Open Quick View pop-up if product has multiple size or color options
    if ((product.sizes && product.sizes.length > 1) || (product.colors && product.colors.length > 1)) {
      setQuickViewProduct(product);
    } else {
      addToCart(product, product.sizes?.[0] || 'One Size', product.colors?.[0] || 'Default', 1);
    }
  };

  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsFavorite(!isFavorite);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="group h-full flex flex-col"
    >
      <div className="eh-product-photo relative bg-card rounded-lg overflow-hidden mb-3 aspect-[3/4]">
        {/* Image Container */}
        <Link to={`/product/${product.id}`} className="w-full h-full relative bg-muted block">
          <img
            src={currentImage}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={e => {
              const img = e.target as HTMLImageElement
              img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23ddd%22 width=%22400%22 height=%22400%22/%3E%3C/svg%3E'
            }}
          />
        </Link>

        {/* Badge */}
        {product.badge && (
          <div className="absolute top-3 left-3">
            <span className="inline-block px-2.5 py-1 rounded-md bg-destructive text-white text-xs font-semibold">
              {product.badge}
            </span>
          </div>
        )}

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute top-3 right-3">
            <span className="inline-block px-2.5 py-1 rounded-md bg-primary text-primary-foreground text-xs font-semibold">
              {Math.round(discountPercent)}% OFF
            </span>
          </div>
        )}

        {/* Out of Stock Overlay */}
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">Out of Stock</span>
          </div>
        )}

        {/* Image Navigation */}
        {product.images?.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
            {product.images.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentImageIndex(idx);
                }}
                className={`w-2 h-2 rounded-full transition-all ${
                  idx === currentImageIndex ? 'bg-primary w-3' : 'bg-white/50'
                }`}
                aria-label={`View image ${idx + 1}`}
              />
            ))}
          </div>
        )}

        {/* Actions Overlay */}
        <div
          className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none flex items-end justify-center pb-4 gap-2 px-4"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleQuickAdd}
            disabled={!product.inStock}
            className="flex-1 max-w-xs py-2 px-3 rounded-md bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed pointer-events-auto"
          >
            <ShoppingCart className="inline h-4 w-4 mr-1" />
            Add to Cart
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleFavoriteToggle}
            className={`p-2 rounded-md transition-colors pointer-events-auto ${
              isFavorite
                ? 'bg-destructive text-white'
                : 'bg-white/80 text-foreground hover:bg-white'
            }`}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart
              className="h-4 w-4"
              fill={isFavorite ? 'currentColor' : 'none'}
            />
          </motion.button>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col">
        {/* Category */}
        <span className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
          {product.category}
        </span>

        {/* Name */}
        <Link to={`/product/${product.id}`} className="font-semibold text-sm text-foreground line-clamp-2 mb-3 group-hover:text-primary transition-colors">
          {product.name}
        </Link>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-auto">
          <span className="font-bold text-foreground">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleQuickAdd}
        disabled={!product.inStock}
        className="eh-product-add-button"
      >
        <ShoppingCart className="h-4 w-4" />
        Add to cart
      </button>

      {/* In Stock Status */}
      <div className="mt-3">
        {product.inStock ? (
          <span className="text-xs text-green-600 font-medium">In Stock</span>
        ) : (
          <span className="text-xs text-destructive font-medium">
            Out of Stock
          </span>
        )}
      </div>
    </motion.div>
  );
}
