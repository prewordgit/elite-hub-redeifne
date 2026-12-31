import { useState } from 'react';
import { CATEGORIES, COLORS, SIZES, Product } from '../../../data/mockData';
import { FilterState } from '../../../hooks/useProductFilters';
import { X, ChevronDown, RotateCcw, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FiltersPanelProps {
  filters: FilterState;
  products: Product[];
  totalProducts: number;
  onFilterChange: (key: keyof FilterState, value: any) => void;
  onToggleCategory: (category: string) => void;
  onToggleColor: (color: string) => void;
  onToggleSize: (size: string) => void;
  onResetFilters: () => void;
  onClose?: () => void;
}

export function FiltersPanel({
  filters,
  products,
  totalProducts,
  onFilterChange,
  onToggleCategory,
  onToggleColor,
  onToggleSize,
  onResetFilters,
  onClose
}: FiltersPanelProps) {
  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    colors: true,
    sizes: true,
    status: true
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'sortBy') return false;
    if (key === 'priceRange') return value[0] > 0 || value[1] < 10000;
    if (Array.isArray(value)) return value.length > 0;
    if (key === 'inStock') return value === true;
    if (key === 'search') return value !== '';
    return false;
  });

  const activeTags: { type: string; value: string; onRemove: () => void }[] = [];
  filters.categories.forEach(cat => activeTags.push({ type: 'Category', value: cat, onRemove: () => onToggleCategory(cat) }));
  filters.colors.forEach(col => activeTags.push({ type: 'Color', value: col, onRemove: () => onToggleColor(col) }));
  filters.sizes.forEach(sz => activeTags.push({ type: 'Size', value: sz, onRemove: () => onToggleSize(sz) }));
  if (filters.priceRange[0] > 0 || filters.priceRange[1] < 10000) {
    activeTags.push({ type: 'Price', value: `৳${filters.priceRange[0]} – ৳${filters.priceRange[1]}`, onRemove: () => onFilterChange('priceRange', [0, 10000]) });
  }
  if (filters.inStock) activeTags.push({ type: 'Availability', value: 'In Stock', onRemove: () => onFilterChange('inStock', false) });

  const sectionHeader = (title: string, section: keyof typeof openSections) => (
    <button type="button" onClick={() => toggleSection(section)} aria-expanded={openSections[section]} className="eh-filter-section-trigger">
      <span>{title}</span>
      <ChevronDown className={`eh-filter-chevron ${openSections[section] ? 'is-open' : ''}`} />
    </button>
  );

  const optionRow = (label: string, count: number, selected: boolean, onClick: () => void) => (
    <button type="button" onClick={onClick} className="eh-filter-option">
      <span className={`eh-filter-check ${selected ? 'is-selected' : ''}`}>{selected && <Check size={13} strokeWidth={3} />}</span>
      <span className={`eh-filter-option-label ${selected ? 'is-selected' : ''}`}>{label}</span>
      <span className="eh-filter-option-count">{count}</span>
    </button>
  );

  return (
    <div className="elite-filters-panel eh-filter-panel flex flex-col h-full bg-white font-sans select-none">
      <div className="eh-filter-panel-top">
        <span className="eh-filter-result-count">{totalProducts} results</span>
        {onClose && <button type="button" onClick={onClose} className="md:hidden eh-filter-close" aria-label="Close filters"><X size={19} /></button>}
      </div>

      <AnimatePresence>
        {activeTags.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="eh-filter-active-tags">
            {activeTags.map((tag, i) => (
              <span key={`${tag.type}-${tag.value}-${i}`} className="eh-filter-tag">
                <span>{tag.value}</span>
                <button type="button" onClick={tag.onRemove} aria-label={`Remove ${tag.value} filter`}><X size={12} /></button>
              </span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`eh-filter-sections flex-1 overflow-y-auto ${onClose ? 'pb-28' : 'pb-5'}`}>
        <section className="eh-filter-section">
          {sectionHeader('Product type', 'categories')}
          <AnimatePresence initial={false}>
            {openSections.categories && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="eh-filter-section-content">
              {CATEGORIES.filter(c => c !== 'All').map(category => optionRow(category, products.filter(p => p.category === category).length, filters.categories.includes(category), () => onToggleCategory(category)))}
            </motion.div>}
          </AnimatePresence>
        </section>

        <section className="eh-filter-section">
          {sectionHeader('Price', 'price')}
          <AnimatePresence initial={false}>
            {openSections.price && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="eh-filter-section-content">
              <div className="eh-filter-range">
                <div className="eh-filter-range-track" />
                <input aria-label="Minimum price" type="range" min="0" max="10000" step="50" value={filters.priceRange[0]} onChange={e => onFilterChange('priceRange', [Math.min(Number(e.target.value), filters.priceRange[1]), filters.priceRange[1]])} />
                <input aria-label="Maximum price" type="range" min="0" max="10000" step="50" value={filters.priceRange[1]} onChange={e => onFilterChange('priceRange', [filters.priceRange[0], Math.max(Number(e.target.value), filters.priceRange[0])])} />
              </div>
              <div className="eh-filter-price-inputs">
                <label className="eh-filter-price-box"><span>৳</span><input aria-label="Minimum price value" type="number" min="0" value={filters.priceRange[0]} onChange={e => onFilterChange('priceRange', [Math.min(Math.max(0, Number(e.target.value)), filters.priceRange[1]), filters.priceRange[1]])} /></label>
                <span className="eh-filter-price-to">to</span>
                <label className="eh-filter-price-box"><span>৳</span><input aria-label="Maximum price value" type="number" min="0" value={filters.priceRange[1]} onChange={e => onFilterChange('priceRange', [filters.priceRange[0], Math.max(filters.priceRange[0], Number(e.target.value))])} /></label>
              </div>
            </motion.div>}
          </AnimatePresence>
        </section>

        <section className="eh-filter-section">
          {sectionHeader('Color', 'colors')}
          <AnimatePresence initial={false}>
            {openSections.colors && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="eh-filter-section-content">
              {COLORS.map(color => optionRow(color, products.filter(p => p.colors.includes(color)).length, filters.colors.includes(color), () => onToggleColor(color)))}
            </motion.div>}
          </AnimatePresence>
        </section>

        <section className="eh-filter-section">
          {sectionHeader('Size', 'sizes')}
          <AnimatePresence initial={false}>
            {openSections.sizes && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="eh-filter-section-content">
              {SIZES.map(size => optionRow(size, products.filter(p => p.sizes.includes(size)).length, filters.sizes.includes(size), () => onToggleSize(size)))}
            </motion.div>}
          </AnimatePresence>
        </section>

        <section className="eh-filter-section">
          {sectionHeader('Availability', 'status')}
          <AnimatePresence initial={false}>
            {openSections.status && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="eh-filter-section-content">
              {optionRow('In stock only', products.filter(p => p.inStock).length, filters.inStock, () => onFilterChange('inStock', !filters.inStock))}
            </motion.div>}
          </AnimatePresence>
        </section>
      </div>
      {hasActiveFilters && <div className="eh-filter-panel-footer"><button type="button" onClick={onResetFilters}><RotateCcw size={13} /> Clear all filters</button></div>}
    </div>
  );
}
