'use client'

import { Product } from '../../../data/mockData'
import { ProductCard } from './ProductCard'
import { motion } from 'framer-motion'

interface ProductGridProps {
  products: Product[]
  favorites: Set<string>
  onFavoriteToggle: (productId: string) => void
  onQuickView: (product: Product) => void
}

export function ProductGrid({
  products,
  favorites,
  onFavoriteToggle,
  onQuickView
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <p className="text-lg font-semibold text-foreground mb-2">
            No products found
          </p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your filters or search terms
          </p>
        </div>
      </div>
    )
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0
      }
    }
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
    >
      {products.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          isFavorite={favorites.has(product.id)}
          onFavoriteToggle={() => onFavoriteToggle(product.id)}
          onQuickView={() => onQuickView(product)}
        />
      ))}
    </motion.div>
  )
}
