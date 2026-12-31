'use client'

import { FilterState } from '../../../hooks/useProductFilters'
import { Filter, ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'

interface ProductToolbarProps {
  totalProducts: number
  activeFilterCount: number
  currentSort: FilterState['sortBy']
  onSortChange: (sort: FilterState['sortBy']) => void
  onFilterToggle: () => void
  onResetFilters: () => void
}

const SORT_OPTIONS: Array<{
  value: FilterState['sortBy']
  label: string
}> = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' }
]

export function ProductToolbar({
  totalProducts,
  activeFilterCount,
  currentSort,
  onSortChange,
  onFilterToggle,
  onResetFilters
}: ProductToolbarProps) {
  const [isSortOpen, setIsSortOpen] = useState(false)

  const currentSortLabel =
    SORT_OPTIONS.find(o => o.value === currentSort)?.label || 'Relevance'

  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{totalProducts}</span> results
        </div>

        {/* Toolbar Actions */}
        <div className="flex items-center gap-3">
          {activeFilterCount > 0 && <button type="button" onClick={onResetFilters} className="eh-filter-clear-pill">Clear all</button>}
          {/* Filter Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onFilterToggle}
            className="md:hidden flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors relative"
          >
            <Filter className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"
              >
                {activeFilterCount}
              </motion.span>
            )}
          </motion.button>

          {/* Sort Dropdown */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-muted text-foreground hover:bg-input transition-colors font-medium text-sm"
            >
              <span>Sort: {currentSortLabel}</span>
              <motion.div
                animate={{ rotate: isSortOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="h-4 w-4" />
              </motion.div>
            </motion.button>

            {/* Sort Dropdown Menu */}
            {isSortOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full right-0 mt-2 w-56 rounded-md bg-card border border-border shadow-lg z-10"
              >
                <div className="p-2">
                  {SORT_OPTIONS.map(option => (
                    <motion.button
                      key={option.value}
                      whileHover={{ backgroundColor: 'var(--color-muted)' }}
                      onClick={() => {
                        onSortChange(option.value)
                        setIsSortOpen(false)
                      }}
                      className={`w-full text-left px-4 py-2 rounded-md text-sm transition-colors ${
                        currentSort === option.value
                          ? 'bg-primary text-primary-foreground font-medium'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      {option.label}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="text-xs text-muted-foreground"
        >
          {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''} applied
        </motion.div>
      )}
    </div>
  )
}
