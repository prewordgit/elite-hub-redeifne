import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { MOCK_PRODUCTS, Product } from "../data/mockData";
import { useProductFilters } from "../hooks/useProductFilters";
import { FiltersPanel } from "../components/shop/filters/FiltersPanel";
import { ProductGrid } from "../components/shop/products/ProductGrid";
import { ProductToolbar } from "../components/shop/products/ProductToolbar";
import { QuickViewModal } from "../components/shop/products/QuickViewModal";
import { motion, AnimatePresence } from "framer-motion";

export function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category");
  const searchQuery = searchParams.get("q") || "";

  // Dynamic products list from storage
  const [products] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("elitehub_products_list");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.length > 0) return parsed;
        } catch (e) {}
      }
    }
    return MOCK_PRODUCTS;
  });

  const {
    filters,
    filteredProducts,
    favorites,
    updateFilter,
    toggleCategory,
    toggleColor,
    toggleSize,
    toggleFavorite,
    resetFilters,
    activeFilterCount,
  } = useProductFilters(products);

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Sync initial URL params to filters
  useEffect(() => {
    if (activeCategory) {
      updateFilter("categories", [activeCategory]);
    }
    if (searchQuery) {
      updateFilter("search", searchQuery);
    }
  }, [activeCategory, searchQuery, updateFilter]);

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Filters Sidebar Overlay */}
      <AnimatePresence>
        {isMobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex md:hidden"
          >
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setIsMobileFiltersOpen(false)}
            />

            {/* Sidebar */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="relative w-[85%] max-w-sm bg-background h-full shadow-none flex flex-col z-50"
            >
              <div className="flex-1 h-full overflow-hidden p-4 pb-24 flex flex-col bg-white">
                <FiltersPanel
                  filters={filters}
                  products={products}
                  totalProducts={filteredProducts.length}
                  onFilterChange={updateFilter}
                  onToggleCategory={toggleCategory}
                  onToggleColor={toggleColor}
                  onToggleSize={toggleSize}
                  onResetFilters={resetFilters}
                  onClose={() => setIsMobileFiltersOpen(false)}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Desktop Filters Sidebar */}
          <div className="hidden md:block w-64 flex-shrink-0">
            <div className="sticky top-24 h-[calc(100vh-6rem)]">
              <FiltersPanel
                filters={filters}
                products={products}
                totalProducts={filteredProducts.length}
                onFilterChange={updateFilter}
                onToggleCategory={toggleCategory}
                onToggleColor={toggleColor}
                onToggleSize={toggleSize}
                onResetFilters={resetFilters}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <ProductToolbar
              totalProducts={filteredProducts.length}
              activeFilterCount={activeFilterCount}
              currentSort={filters.sortBy}
              onSortChange={(sort) => updateFilter("sortBy", sort)}
              onFilterToggle={() => setIsMobileFiltersOpen(true)}
              onResetFilters={resetFilters}
            />

            <ProductGrid
              products={filteredProducts}
              favorites={favorites}
              onFavoriteToggle={toggleFavorite}
              onQuickView={setQuickViewProduct}
            />
          </div>
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        isFavorite={quickViewProduct ? favorites.has(quickViewProduct.id) : false}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onFavoriteToggle={() =>
          quickViewProduct && toggleFavorite(quickViewProduct.id)
        }
      />
    </div>
  );
}
