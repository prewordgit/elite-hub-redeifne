'use client'

import { useState } from 'react';
import { CATEGORIES, COLORS, SIZES } from '../../../data/mockData';
import { FilterState } from '../../../hooks/useProductFilters';
import { X, ChevronDown, ChevronUp, RotateCcw, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FiltersPanelProps {
  filters: FilterState
  onFilterChange: (key: keyof FilterState, value: any) => void
  onToggleCategory: (category: string) => void
  onToggleColor: (color: string) => void
  onToggleSize: (size: string) => void
  onResetFilters: () => void
  onClose?: () => void
}

export function FiltersPanel({
  filters,
  onFilterChange,
  onToggleCategory,
  onToggleColor,
  onToggleSize,
  onResetFilters,
  onClose
}: FiltersPanelProps) {
  // Accordion open/close states
  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    colors: true,
    sizes: true,
    status: true
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'sortBy') return false
    if (key === 'priceRange') return value[0] > 0 || value[1] < 10000
    if (Array.isArray(value)) return value.length > 0
    if (key === 'inStock') return value === true
    if (key === 'search') return value !== ''
    return false
  });

  // Flat list of active tags to display on top for super premium feel
  const activeTags: { type: string, value: string, onRemove: () => void }[] = [];
  
  filters.categories.forEach(cat => {
    activeTags.push({ type: 'Category', value: cat, onRemove: () => onToggleCategory(cat) });
  });
  filters.colors.forEach(col => {
    activeTags.push({ type: 'Color', value: col, onRemove: () => onToggleColor(col) });
  });
  filters.sizes.forEach(sz => {
    activeTags.push({ type: 'Size', value: sz, onRemove: () => onToggleSize(sz) });
  });
  if (filters.priceRange[0] > 0 || filters.priceRange[1] < 10000) {
    activeTags.push({
      type: 'Price',
      value: `BDT ${filters.priceRange[0]} - ${filters.priceRange[1]}`,
      onRemove: () => onFilterChange('priceRange', [0, 10000])
    });
  }
  if (filters.inStock) {
    activeTags.push({ type: 'Status', value: 'In Stock', onRemove: () => onFilterChange('inStock', false) });
  }

  return (
    <div className="elite-filters-panel flex flex-col h-full bg-white font-sans select-none">
      {/* FILTER PANEL HEADER */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-6 bg-brand-orange rounded-full"></span>
          <h2 className="text-[15px] font-semibold normal-case tracking-tight text-slate-900">
            Filters
          </h2>
        </div>
        
        <div className="flex items-center gap-1.5">
          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="text-[11px] font-medium normal-case tracking-normal text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors p-1"
              title="Reset All Filters"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden p-1.5 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-black transition-all"
              aria-label="Close filters"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* ACTIVE TAGS CONTAINER */}
      <AnimatePresence>
        {activeTags.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-wrap gap-1.5 mb-5 p-2 bg-slate-50 border border-slate-100 rounded-2xl shrink-0"
          >
            {activeTags.map((tag, i) => (
              <span 
                key={`${tag.type}-${tag.value}-${i}`}
                className="inline-flex items-center gap-1 bg-white border border-slate-200 text-[10px] font-semibold normal-case tracking-normal text-slate-700 pl-2.5 pr-1.5 py-1 rounded-lg shadow-sm"
              >
                <span className="text-gray-400 text-[9px] font-medium">{tag.type}:</span>
                <span>{tag.value}</span>
                <button 
                  onClick={tag.onRemove}
                  className="p-0.5 hover:bg-gray-100 text-gray-400 hover:text-red-500 rounded-md transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCROLLABLE FILTER SECTIONS */}
      <div className={`flex-1 overflow-y-auto space-y-4 pr-1.5 scrollbar-thin scrollbar-thumb-gray-200 ${onClose ? 'pb-32' : 'pb-6'}`}>
        
        {/* SECTION: CATEGORIES */}
        <div className="border border-slate-200 rounded-2xl p-4 transition-colors hover:border-slate-300 bg-white">
          <button
            onClick={() => toggleSection('categories')}
            className="flex w-full items-center justify-between font-semibold text-[12px] normal-case tracking-tight text-slate-800"
          >
            <span className="flex items-center gap-2">Categories</span>
            {openSections.categories ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>
          
          <AnimatePresence initial={false}>
            {openSections.categories && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {CATEGORIES.filter(c => c !== 'All').map(category => {
                    const isSelected = filters.categories.includes(category);
                    return (
                      <button 
                        key={category} 
                        type="button"
                        onClick={() => onToggleCategory(category)}
                        className="flex items-center justify-between cursor-pointer group py-1.5 w-full text-left"
                      >
                        <div className="flex items-center">
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all duration-200 shrink-0 ${
                            isSelected 
                              ? 'bg-black border-black text-white' 
                              : 'border-gray-200 group-hover:border-black bg-white'
                          }`}>
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className={`ml-3.5 text-xs transition-colors duration-200 ${
                            isSelected ? 'text-gray-950 font-black' : 'text-gray-500 group-hover:text-gray-900 font-semibold'
                          }`}>
                            {category}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* SECTION: PRICE */}
        <div className="border border-gray-100/80 rounded-2xl p-4 transition-all hover:border-gray-200/80 bg-white">
          <button
            onClick={() => toggleSection('price')}
            className="flex w-full items-center justify-between font-black text-[11px] uppercase tracking-[0.18em] text-gray-800"
          >
            <span>Price Range</span>
            {openSections.price ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          <AnimatePresence initial={false}>
            {openSections.price && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="flex gap-3 items-center">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-[9px] font-black text-gray-400 uppercase tracking-wider">
                      Min
                    </span>
                    <input
                      type="number"
                      value={filters.priceRange[0] === 0 ? '' : filters.priceRange[0]}
                      placeholder="0"
                      onChange={e => onFilterChange('priceRange', [Math.max(0, Number(e.target.value)), filters.priceRange[1]])}
                      className="w-full pl-11 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200 focus:bg-white transition-all"
                    />
                  </div>
                  <span className="text-gray-300 font-bold">-</span>
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-[9px] font-black text-gray-400 uppercase tracking-wider">
                      Max
                    </span>
                    <input
                      type="number"
                      value={filters.priceRange[1] === 0 ? '' : filters.priceRange[1]}
                      placeholder="10000"
                      onChange={e => onFilterChange('priceRange', [filters.priceRange[0], Math.max(0, Number(e.target.value))])}
                      className="w-full pl-11 pr-3 py-2.5 bg-gray-50/70 border border-gray-100 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-orange focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[10px] font-bold text-gray-400 font-mono">
                  <span>BDT {filters.priceRange[0]}</span>
                  <span>BDT {filters.priceRange[1]}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* SECTION: COLORS (TEXT-ONLY LAYOUT) */}
        <div className="border border-gray-100/80 rounded-2xl p-4 transition-all hover:border-gray-200/80 bg-white">
          <button
            onClick={() => toggleSection('colors')}
            className="flex w-full items-center justify-between font-black text-[11px] uppercase tracking-[0.18em] text-gray-800"
          >
            <span>Colors</span>
            {openSections.colors ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          <AnimatePresence initial={false}>
            {openSections.colors && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                {/* Modern Square Pill Grid for Color Names */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {COLORS.map(color => {
                    const isSelected = filters.colors.includes(color);
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => onToggleColor(color)}
                        className={`text-[11px] font-medium normal-case py-2.5 rounded-full border text-center transition-all ${
                          isSelected 
                            ? 'bg-black text-white border-black' 
                            : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-400 text-slate-700 font-medium'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* SECTION: SIZES */}
        <div className="border border-gray-100/80 rounded-2xl p-4 transition-all hover:border-gray-200/80 bg-white">
          <button
            onClick={() => toggleSection('sizes')}
            className="flex w-full items-center justify-between font-black text-[11px] uppercase tracking-[0.18em] text-gray-800"
          >
            <span>Size</span>
            {openSections.sizes ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          <AnimatePresence initial={false}>
            {openSections.sizes && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                {/* Modern Square Pill Grid */}
                <div className="grid grid-cols-4 gap-2">
                  {SIZES.map(size => {
                    const isSelected = filters.sizes.includes(size);
                    const isOneSize = size.toLowerCase() === "one size";
                    
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => onToggleSize(size)}
                        className={`text-[10px] font-black uppercase py-2.5 rounded-xl border text-center transition-all ${
                          isOneSize ? 'col-span-2 text-[9px]' : ''
                        } ${
                          isSelected 
                            ? 'bg-black text-white border-black shadow-md' 
                            : 'border-gray-100 bg-gray-50/30 hover:bg-white hover:border-black text-gray-700 font-extrabold'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* SECTION: IN STOCK / STATUS */}
        <div className="border border-gray-100/80 rounded-2xl p-4 transition-all hover:border-gray-200/80 bg-white">
          <button
            onClick={() => toggleSection('status')}
            className="flex w-full items-center justify-between font-black text-[11px] uppercase tracking-[0.18em] text-gray-800"
          >
            <span>Availability</span>
            {openSections.status ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          <AnimatePresence initial={false}>
            {openSections.status && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-between py-1">
                  <span className="text-xs text-gray-500 font-semibold uppercase">In Stock Only</span>
                  
                  {/* Luxury Rounded Toggle Switch */}
                  <button
                    type="button"
                    onClick={() => onFilterChange('inStock', !filters.inStock)}
                    className={`relative w-10 h-6 rounded-full transition-all duration-300 flex items-center p-0.5 ${
                      filters.inStock ? 'bg-black' : 'bg-gray-100'
                    }`}
                  >
                    <motion.span 
                      layout
                      className="w-5 h-5 rounded-full bg-white shadow-md"
                      animate={{ x: filters.inStock ? 14 : 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* FOOTER RESET ACTION */}
      {hasActiveFilters && (
        <div className={`pt-4 border-t border-gray-100 shrink-0 ${onClose ? 'pb-24' : 'pb-2'}`}>
          <button
            onClick={onResetFilters}
            className="w-full py-3 px-4 bg-black hover:bg-slate-800 text-white text-[11px] font-semibold normal-case tracking-wide rounded-full shadow-none transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear All Filters
          </button>
        </div>
      )}
    </div>
  )
}
