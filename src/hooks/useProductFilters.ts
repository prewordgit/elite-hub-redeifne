import { useState, useCallback, useMemo } from 'react'
import { Product } from '../data/mockData'

export interface FilterState {
  categories: string[]
  colors: string[]
  sizes: string[]
  priceRange: [number, number]
  inStock: boolean
  rating: number
  search: string
  sortBy: 'relevance' | 'price-low' | 'price-high' | 'rating' | 'newest'
}

const DEFAULT_FILTERS: FilterState = {
  categories: [],
  colors: [],
  sizes: [],
  priceRange: [0, 10000],
  inStock: false,
  rating: 0,
  search: '',
  sortBy: 'newest'
}

export function useProductFilters(initialProducts: Product[]) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())

  const filteredProducts = useMemo(() => {
    let result = [...initialProducts]

    // Filter by search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(searchLower) ||
          (p.description && p.description.toLowerCase().includes(searchLower)) ||
          p.category.toLowerCase().includes(searchLower)
      )
    }

    // Filter by categories
    if (filters.categories.length > 0) {
      if (filters.categories.includes("New")) {
        const otherCategories = filters.categories.filter(c => c !== "New");
        result = result.filter(p => p.isNew || (otherCategories.length > 0 && otherCategories.includes(p.category)));
      } else {
        result = result.filter(p => filters.categories.includes(p.category))
      }
    }

    // Filter by colors
    if (filters.colors.length > 0) {
      result = result.filter(p =>
        filters.colors.some(color => p.colors.includes(color))
      )
    }

    // Filter by sizes
    if (filters.sizes.length > 0) {
      result = result.filter(p =>
        filters.sizes.some(size => p.sizes.includes(size))
      )
    }

    // Filter by price range
    result = result.filter(
      p => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
    )

    // Filter by in stock
    if (filters.inStock) {
      result = result.filter(p => p.inStock)
    }

    // Sort results
    switch (filters.sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-high':
        result.sort((a, b) => b.price - a.price)
        break
      case 'newest':
        result.sort((a, b) => {
          if (a.isNew && !b.isNew) return -1;
          if (!a.isNew && b.isNew) return 1;
          return 0;
        })
        break
      case 'relevance':
      default:
        break
    }

    return result
  }, [filters, initialProducts])

  const updateFilter = useCallback(
    (key: keyof FilterState, value: any) => {
      setFilters(prev => ({
        ...prev,
        [key]: value
      }))
    },
    []
  )

  const toggleCategory = useCallback((category: string) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }))
  }, [])

  const toggleColor = useCallback((color: string) => {
    setFilters(prev => ({
      ...prev,
      colors: prev.colors.includes(color)
        ? prev.colors.filter(c => c !== color)
        : [...prev.colors, color]
    }))
  }, [])

  const toggleSize = useCallback((size: string) => {
    setFilters(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }))
  }, [])

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev)
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId)
      } else {
        newFavorites.add(productId)
      }
      return newFavorites
    })
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  const activeFilterCount = useMemo(() => {
    return (
      filters.categories.length +
      filters.colors.length +
      filters.sizes.length +
      (filters.inStock ? 1 : 0) +
      (filters.priceRange[0] > 0 || filters.priceRange[1] < 500 ? 1 : 0)
    )
  }, [filters])

  return {
    filters,
    filteredProducts,
    favorites,
    updateFilter,
    toggleCategory,
    toggleColor,
    toggleSize,
    toggleFavorite,
    resetFilters,
    activeFilterCount
  }
}
