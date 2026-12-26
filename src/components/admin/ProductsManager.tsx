import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  DollarSign,
  Database,
  AlertTriangle,
  Download,
  Eye,
  Tag,
  Package,
  Check,
  HelpCircle,
  Code,
  ShieldCheck,
  X,
  Trash,
  ShoppingBag,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkDeleteProducts,
  updateVariantStock,
  exportProductsCSV,
  ManagedProduct,
  ProductVariant,
  SUPABASE_PRODUCTS_SCHEMA,
  SUPABASE_PRODUCTS_QUERIES,
} from "../../data/productsManager";
import { CATEGORIES, refreshMockProducts } from "../../data/mockData";
import { StatCard } from "./StatCard";

const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=800",
];

export function ProductsManager() {
  const [products, setProducts] = useState<ManagedProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ManagedProduct | null>(
    null,
  );

  // Dialog Open States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isSqlReferenceOpen, setIsSqlReferenceOpen] = useState(false);

  // Form State
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formSku, setFormSku] = useState("");
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formDiscountPrice, setFormDiscountPrice] = useState<
    number | undefined
  >(undefined);
  const [formStock, setFormStock] = useState<number>(0);
  const [formCategory, setFormCategory] = useState("");
  const [formStatus, setFormStatus] = useState<"Active" | "Inactive">("Active");
  const [formIsNew, setFormIsNew] = useState(false);
  const [formIsBestSeller, setFormIsBestSeller] = useState(false);
  const [formDescription, setFormDescription] = useState("");
  const [formImages, setFormImages] = useState<string[]>([]);

  // Custom Variant builder state
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [formVariants, setFormVariants] = useState<ProductVariant[]>([]);

  // Add inputs for sizes and colors
  const [newSizeInput, setNewSizeInput] = useState("");
  const [newColorInput, setNewColorInput] = useState("");

  // Automatically update formStock whenever formVariants stock_quantity changes
  useEffect(() => {
    const total = formVariants.reduce(
      (sum, v) => sum + (v.stock_quantity || 0),
      0,
    );
    setFormStock(total);
  }, [formVariants]);

  // Search, Filters & Pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All"); // All, In Stock, Low Stock, Out of Stock
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState<
    "Newest" | "Oldest" | "PriceHigh" | "PriceLow"
  >("Newest");

  // Selection for Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // UI feedback
  const [toastMessage, setToastMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Load Products
  const loadProducts = async () => {
    setIsLoading(true);
    const loaded = await getProducts();
    setProducts(loaded);

    if (loaded.length > 0 && !formCategory) {
      setFormCategory(CATEGORIES[0] || "T-Shirts");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // 1. Calculations & KPI values
  const stats = useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.status === "Active").length;
    const lowStockThreshold = 5;
    const lowStockProducts = products.filter(
      (p) => p.stock > 0 && p.stock <= lowStockThreshold,
    ).length;
    const outOfStockProducts = products.filter((p) => p.stock === 0).length;
    const totalStockQty = products.reduce((sum, p) => sum + p.stock, 0);

    return {
      totalProducts,
      activeProducts,
      lowStockProducts,
      outOfStockProducts,
      totalStockQty,
    };
  }, [products]);

  // 2. Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
      );
    }

    // Category filter
    if (categoryFilter !== "All") {
      result = result.filter((p) => p.category === categoryFilter);
    }

    // Status filter
    if (statusFilter !== "All") {
      result = result.filter((p) => p.status === statusFilter);
    }

    // Stock level filter
    if (stockFilter !== "All") {
      if (stockFilter === "In Stock") {
        result = result.filter((p) => p.stock > 5);
      } else if (stockFilter === "Low Stock") {
        result = result.filter((p) => p.stock > 0 && p.stock <= 5);
      } else if (stockFilter === "Out of Stock") {
        result = result.filter((p) => p.stock === 0);
      }
    }

    // Sort Level
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || "").getTime();
      const dateB = new Date(b.createdAt || "").getTime();
      if (sortOrder === "Newest") return dateB - dateA;
      if (sortOrder === "Oldest") return dateA - dateB;
      if (sortOrder === "PriceHigh") return b.price - a.price;
      if (sortOrder === "PriceLow") return a.price - b.price;
      return 0;
    });

    return result;
  }, [
    products,
    searchQuery,
    categoryFilter,
    stockFilter,
    statusFilter,
    sortOrder,
  ]);

  // 3. Paginated Data
  const paginatedProducts = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredProducts, currentPage]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, stockFilter, statusFilter, sortOrder]);

  // Checkbox Selection Helpers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedProducts.map((p) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  // CSV Trigger
  const handleCSVExport = async () => {
    const loaded = await getProducts();
    const csvContent = exportProductsCSV(loaded);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `elitehub_products_export_${Date.now()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Products catalogue exported as CSV!");
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      window.confirm(
        `Are you sure you want to permanently delete these ${selectedIds.length} selected products?`,
      )
    ) {
      await bulkDeleteProducts(selectedIds);
      await loadProducts();
      setSelectedIds([]);
      showToast(`Successfully deleted ${selectedIds.length} products!`);
    }
  };

  // Single Delete
  const handleDeleteProduct = async (id: string) => {
    if (
      window.confirm(
        "Are you sure you want to permanently delete this product?",
      )
    ) {
      await deleteProduct(id);
      await loadProducts();
      setSelectedProduct(null);
      setIsDetailsOpen(false);
      showToast("Product deleted successfully.");
    }
  };

  // Quick Stock Adjust
  const handleQuickStockAdjust = async (id: string, change: number) => {
    const p = products.find((prod) => prod.id === id);
    if (!p || p.variants.length === 0) return;

    // Always apply quick stock to the first variant to respect variant inventory constraint
    const firstVariant = p.variants[0];
    await updateVariantStock(id, firstVariant.id, change);

    const updated = await getProducts();
    setProducts(updated);

    // update current details panel if open
    if (selectedProduct && selectedProduct.id === id) {
      const updatedSel = updated.find((prod) => prod.id === id);
      if (updatedSel) setSelectedProduct(updatedSel);
    }
    showToast("Variant stock quantity updated!");
  };

  // Image helpers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      setFormImages((prev) => [...prev, base64String]);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (index: number) => {
    setFormImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Open Form
  const handleOpenCreateForm = () => {
    setFormMode("create");
    setFormId("");
    setFormName("");
    const defaultSku = `EH-SKU-${Math.floor(100000 + Math.random() * 900000)}`;
    setFormSku(defaultSku);
    setFormPrice(1500);
    setFormDiscountPrice(undefined);
    setFormCategory(CATEGORIES[0] || "T-Shirts");
    setFormStatus("Active");
    setFormIsNew(false);
    setFormIsBestSeller(false);
    setFormDescription(
      "Elite high-quality outfit engineered with durable fabrics and comfortable materials.",
    );
    setFormImages([
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800",
    ]);

    const initialSizes = ["S", "M", "L"];
    const initialColors = ["Black", "Olive"];
    setSelectedSizes(initialSizes);
    setSelectedColors(initialColors);

    // Seed default variants matrix
    const initialVariants: ProductVariant[] = [];
    let counter = 1;
    initialSizes.forEach((sz) => {
      initialColors.forEach((col) => {
        initialVariants.push({
          id: `v-${defaultSku}-${counter++}`,
          size: sz,
          color: col,
          stock: 0,
          stock_quantity: 0,
          sku: `${defaultSku}-${sz}-${col.substring(0, 3).toUpperCase()}`,
        });
      });
    });
    setFormVariants(initialVariants);

    setIsFormOpen(true);
  };

  const handleOpenEditForm = (prod: ManagedProduct) => {
    setFormMode("edit");
    setFormId(prod.id);
    setFormName(prod.name);
    setFormSku(prod.sku);
    setFormPrice(prod.price);
    setFormDiscountPrice(prod.discountPrice);
    setFormStock(prod.stock);
    setFormCategory(prod.category);
    setFormStatus(prod.status);
    setFormIsNew(prod.isNew || false);
    setFormIsBestSeller(prod.isBestSeller || false);
    setFormDescription(prod.description || "");
    setFormImages(prod.images || []);
    setSelectedSizes(prod.sizes || []);
    setSelectedColors(prod.colors || []);

    const loadedVariants = (prod.variants || []).map((v) => ({
      ...v,
      stock_quantity: v.stock_quantity ?? v.stock ?? 0,
      stock: v.stock ?? v.stock_quantity ?? 0,
      price_override: v.price_override,
    }));
    setFormVariants(loadedVariants);

    setIsFormOpen(true);
  };

  // Save / Submit Form
  const handleSaveProductForm = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      alert("Product Name is required.");
      return;
    }
    if (!formSku.trim()) {
      alert("SKU is required.");
      return;
    }

    if (formImages.length === 0) {
      alert("Please add at least one product image URL.");
      return;
    }

    try {
      if (formMode === "create") {
        const newProduct: ManagedProduct = {
          id: `prod_${Date.now()}`,
          name: formName.trim(),
          price: Number(formPrice),
          discountPrice: formDiscountPrice
            ? Number(formDiscountPrice)
            : undefined,
          category: formCategory,
          images: formImages,
          sizes: selectedSizes,
          colors: selectedColors,
          inStock: formStock > 0,
          isNew: formIsNew,
          isBestSeller: formIsBestSeller,
          sku: formSku.trim(),
          stock: formStock,
          description: formDescription.trim(),
          status: formStatus,
          createdAt: new Date().toISOString(),
          variants: formVariants,
        };

        await createProduct(newProduct);
        showToast("New premium product added to catalog!");
      } else {
        await updateProduct(formId, {
          name: formName.trim(),
          price: Number(formPrice),
          discountPrice: formDiscountPrice
            ? Number(formDiscountPrice)
            : undefined,
          category: formCategory,
          images: formImages,
          sizes: selectedSizes,
          colors: selectedColors,
          isNew: formIsNew,
          isBestSeller: formIsBestSeller,
          sku: formSku.trim(),
          description: formDescription.trim(),
          status: formStatus,
          variants: formVariants,
        });
        showToast("Product specifications updated successfully!");
      }

      await loadProducts();
      setIsFormOpen(false);
    } catch (error: any) {
      alert(error.message || "An error occurred while saving the product.");
    }
  };

  // Helper to sync matrix of variants whenever selection changes
  const syncVariantsMatrix = (newSizes: string[], newColors: string[]) => {
    const sizesToUse = newSizes.length > 0 ? newSizes : ["One Size"];
    const colorsToUse = newColors.length > 0 ? newColors : ["Default"];

    setFormVariants((prev) => {
      const updated: ProductVariant[] = [];
      let counter = 1;
      sizesToUse.forEach((sz) => {
        colorsToUse.forEach((col) => {
          const existing = prev.find(
            (v) =>
              (v.size === sz ||
                (!v.size && sz === "One Size") ||
                (v.size === "One Size" && sz === "One Size")) &&
              (v.color === col ||
                (!v.color && col === "Default") ||
                (v.color === "Default" && col === "Default")),
          );
          if (existing) {
            updated.push({
              ...existing,
              size: sz === "One Size" ? "One Size" : sz,
              color: col === "Default" ? "Default" : col,
            });
          } else {
            updated.push({
              id: `v-${formSku || "EH"}-${Date.now()}-${counter++}`,
              size: sz === "One Size" ? "One Size" : sz,
              color: col === "Default" ? "Default" : col,
              stock: 0,
              stock_quantity: 0,
              sku: `${formSku || "EH-SKU"}-${sz === "One Size" ? "OS" : sz}-${col === "Default" ? "DEF" : col.substring(0, 3).toUpperCase()}`,
            });
          }
        });
      });
      return updated;
    });
  };

  // Toggle Sizes / Colors in list
  const toggleSize = (size: string) => {
    const newSizes = selectedSizes.includes(size)
      ? selectedSizes.filter((s) => s !== size)
      : [...selectedSizes, size];
    setSelectedSizes(newSizes);
    syncVariantsMatrix(newSizes, selectedColors);
  };

  const toggleColor = (color: string) => {
    const newColors = selectedColors.includes(color)
      ? selectedColors.filter((c) => c !== color)
      : [...selectedColors, color];
    setSelectedColors(newColors);
    syncVariantsMatrix(selectedSizes, newColors);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Toast Alert Indicator */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-brand-black border border-brand-orange/40 text-white px-6 py-4 flex items-center gap-3 shadow-2xl rounded-none font-bold uppercase tracking-widest text-[11px]"
          >
            <span className="w-2 h-2 bg-brand-orange rounded-full animate-ping"></span>
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPI Stats Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Products"
          value={stats.totalProducts}
          description={
            <span className="text-gray-400 font-medium">
              In database catalog
            </span>
          }
          icon={<ShoppingBag className="w-6 h-6" />}
          iconBgClass="bg-blue-50"
          iconTextClass="text-blue-600"
        />

        <StatCard
          label="Active Items"
          value={stats.activeProducts}
          description={
            <span className="text-green-500 font-bold">
              Visible on store front
            </span>
          }
          icon={<CheckCircle2 className="w-6 h-6" />}
          iconBgClass="bg-green-50"
          iconTextClass="text-green-600"
        />

        <StatCard
          label="Low Stock warnings"
          value={stats.lowStockProducts}
          description={
            <span
              className={
                stats.lowStockProducts > 0
                  ? "text-orange-500 font-bold"
                  : "text-gray-400 font-medium"
              }
            >
              Fewer than 5 units left
            </span>
          }
          icon={<AlertTriangle className="w-6 h-6" />}
          iconBgClass="bg-orange-50"
          iconTextClass="text-orange-600"
          valueClass={
            stats.lowStockProducts > 0 ? "text-orange-600" : "text-brand-black"
          }
        />

        <StatCard
          label="Out of Stock items"
          value={stats.outOfStockProducts}
          description={
            <span
              className={
                stats.outOfStockProducts > 0
                  ? "text-red-500 font-bold"
                  : "text-gray-400 font-medium"
              }
            >
              Need instant reorder
            </span>
          }
          icon={<XCircle className="w-6 h-6" />}
          iconBgClass="bg-red-50"
          iconTextClass="text-red-600"
          valueClass={
            stats.outOfStockProducts > 0 ? "text-red-600" : "text-brand-black"
          }
        />
      </div>

      {/* Primary Catalog Management Body */}
      <div className="bg-white border border-gray-200">
        {/* Actions & Filters Header */}
        <div className="p-6 md:p-8 border-b border-gray-100 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog by product name or unique SKU..."
                className="w-full bg-gray-50 border border-gray-200 pl-11 pr-4 py-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 rounded-[8px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Database Visual Schema trigger */}
              <button
                onClick={() => setIsSqlReferenceOpen(true)}
                className="bg-gray-100 text-gray-700 hover:bg-gray-200 px-5 py-3.5 text-[10px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2 cursor-pointer rounded-[8px]"
              >
                <Database className="w-3.5 h-3.5" /> Supabase Schema
              </button>

              <button
                onClick={handleCSVExport}
                className="bg-gray-100 text-gray-700 hover:bg-gray-200 px-5 py-3.5 text-[10px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2 cursor-pointer rounded-[8px]"
              >
                <Download className="w-3.5 h-3.5" /> CSV Export
              </button>

              <button
                onClick={handleOpenCreateForm}
                className="bg-brand-black hover:bg-brand-orange text-white px-6 py-3.5 text-[10px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2 cursor-pointer rounded-[8px]"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" /> Add New Product
              </button>
            </div>
          </div>

          {/* Filtering row */}
          <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 border border-gray-100">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                Filters:
              </span>
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-bold uppercase text-brand-black outline-none focus:border-brand-orange rounded-[6px]"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Stock Level Filter */}
            <div className="flex items-center gap-2">
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                Stock Level
              </label>
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-bold uppercase text-brand-black outline-none focus:border-brand-orange rounded-[6px]"
              >
                <option value="All">All Stock Levels</option>
                <option value="In Stock">In Stock (&gt; 5)</option>
                <option value="Low Stock">Low Stock (1-5)</option>
                <option value="Out of Stock">Out of Stock (0)</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-bold uppercase text-brand-black outline-none focus:border-brand-orange rounded-[6px]"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Sort order */}
            <div className="ml-auto flex items-center gap-2">
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                Sort By
              </label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-bold uppercase text-brand-black outline-none focus:border-brand-orange rounded-[6px]"
              >
                <option value="Newest">Newest Added</option>
                <option value="Oldest">Oldest Added</option>
                <option value="PriceHigh">Price: High to Low</option>
                <option value="PriceLow">Price: Low to High</option>
              </select>
            </div>
          </div>

          {/* Bulk Action Controls */}
          {selectedIds.length > 0 && (
            <div className="flex items-center justify-between bg-brand-orange/10 border border-brand-orange/30 p-4 animate-fade-in">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 bg-brand-orange rounded-full"></span>
                <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
                  {selectedIds.length} Products selected for operations
                </span>
              </div>
              <button
                onClick={handleBulkDelete}
                className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" /> Bulk Delete Selected
              </button>
            </div>
          )}
        </div>

        {/* Data Catalog Table */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-24 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 border-4 border-gray-200 border-t-brand-orange rounded-full animate-spin mb-4"></div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                Compiling catalog database...
              </p>
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="p-24 flex flex-col items-center justify-center text-center">
              <AlertTriangle className="w-12 h-12 text-gray-300 mb-4" />
              <h3 className="font-black text-lg uppercase tracking-widest text-brand-black mb-2">
                No Products Found
              </h3>
              <p className="text-[12px] text-gray-500 font-medium max-w-sm mx-auto leading-relaxed">
                No products match your current keyword search, category
                selector, or stock filters. Try adjusting your parameters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("All");
                  setStockFilter("All");
                  setStatusFilter("All");
                }}
                className="mt-6 border border-brand-black text-brand-black px-6 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-brand-black hover:text-white transition-all"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="py-5 px-6 w-12 text-center">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={
                        selectedIds.length === paginatedProducts.length &&
                        paginatedProducts.length > 0
                      }
                      className="w-4 h-4 accent-brand-orange rounded-none cursor-pointer"
                    />
                  </th>
                  <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Product Details
                  </th>
                  <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    SKU / Code
                  </th>
                  <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Stock Status
                  </th>
                  <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Price (BDT)
                  </th>
                  <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Status
                  </th>
                  <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Created
                  </th>
                  <th className="py-5 px-6 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedProducts.map((p) => {
                  const isLowStock = p.stock > 0 && p.stock <= 5;
                  const isOut = p.stock === 0;

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-50/50 transition-colors group"
                    >
                      {/* Checkbox Select */}
                      <td className="py-5 px-6 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={(e) =>
                            handleSelectOne(p.id, e.target.checked)
                          }
                          className="w-4 h-4 accent-brand-orange rounded-none cursor-pointer"
                        />
                      </td>

                      {/* Info & Name */}
                      <td className="py-5 px-4">
                        <div className="flex items-center gap-4">
                          <img
                            src={p.images[0] || PLACEHOLDER_IMAGES[0]}
                            alt={p.name}
                            className="w-14 h-14 object-cover border border-gray-200/60 bg-gray-50"
                          />
                          <div className="max-w-[200px] sm:max-w-xs md:max-w-md lg:max-w-lg">
                            <button
                              onClick={() => {
                                setSelectedProduct(p);
                                setIsDetailsOpen(true);
                              }}
                              className="font-black text-[13px] text-brand-black hover:text-brand-orange transition-colors uppercase tracking-tight text-left block"
                            >
                              {p.name}
                            </button>
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mt-1">
                              {p.category}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* SKU */}
                      <td className="py-5 px-4 font-mono text-[12px] text-brand-black font-bold">
                        {p.sku || "N/A"}
                      </td>

                      {/* Stock Info with warning badges */}
                      <td className="py-5 px-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            {isOut ? (
                              <span className="inline-flex items-center px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-red-50 text-red-600 border border-red-100 rounded-[6px]">
                                Out of Stock
                              </span>
                            ) : isLowStock ? (
                              <span className="inline-flex items-center px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-orange-50 text-orange-600 border border-orange-100 rounded-[6px] animate-pulse">
                                Low Stock ({p.stock})
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-green-50 text-green-600 border border-green-100 rounded-[6px]">
                                Active In Stock
                              </span>
                            )}
                          </div>

                          {/* Stock adjusting trigger row */}
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-mono font-bold text-gray-800">
                              {p.stock} units
                            </span>
                            <div className="flex items-center gap-0.5 ml-2">
                              <button
                                onClick={() => handleQuickStockAdjust(p.id, -1)}
                                className="w-5 h-5 bg-gray-100 hover:bg-gray-200 text-brand-black text-[12px] font-bold flex items-center justify-center transition-colors"
                                title="Subtract 1"
                              >
                                -
                              </button>
                              <button
                                onClick={() => handleQuickStockAdjust(p.id, 5)}
                                className="w-5 h-5 bg-gray-100 hover:bg-brand-black hover:text-white text-[11px] font-bold flex items-center justify-center transition-colors px-1"
                                title="Add 5"
                              >
                                +5
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Pricing column */}
                      <td className="py-5 px-4">
                        <div className="font-mono text-[13px] font-bold text-brand-black">
                          {p.discountPrice ? (
                            <div className="space-y-0.5">
                              <p className="text-gray-900">
                                {p.discountPrice.toLocaleString()} BDT
                              </p>
                              <p className="text-gray-400 line-through text-[11px] font-medium">
                                {p.price.toLocaleString()} BDT
                              </p>
                            </div>
                          ) : (
                            <span>{p.price.toLocaleString()} BDT</span>
                          )}
                        </div>
                      </td>

                      {/* Status Checkbox */}
                      <td className="py-5 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-widest border rounded-[6px] ${
                            p.status === "Active"
                              ? "border-green-200 text-green-700 bg-green-50"
                              : "border-gray-200 text-gray-500 bg-gray-50"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>

                      {/* Date Created */}
                      <td className="py-5 px-4 text-[11px] text-gray-500 font-medium">
                        {p.createdAt
                          ? new Date(p.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "N/A"}
                      </td>

                      {/* Row actions */}
                      <td className="py-5 px-6 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setIsDetailsOpen(true);
                            }}
                            className="text-gray-400 hover:text-brand-orange transition-colors"
                            title="Quick View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEditForm(p)}
                            className="text-gray-400 hover:text-brand-orange transition-colors"
                            title="Edit Specifications"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete Item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Catalog Pagination Footer */}
        {filteredProducts.length > 0 && (
          <div className="p-6 md:p-8 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">
              Showing{" "}
              <span className="font-mono text-brand-black font-bold">
                {(currentPage - 1) * itemsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-mono text-brand-black font-bold">
                {Math.min(currentPage * itemsPerPage, filteredProducts.length)}
              </span>{" "}
              of{" "}
              <span className="font-mono text-brand-black font-bold">
                {filteredProducts.length}
              </span>{" "}
              premium products
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 text-[11px] font-black uppercase tracking-widest transition-all ${
                        currentPage === page
                          ? "bg-brand-black text-white"
                          : "border border-gray-100 hover:bg-white text-gray-700"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className="w-10 h-10 border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SQL DATABASE BLUEPRINT SHEET DIALOG */}
      <AnimatePresence>
        {isSqlReferenceOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-black/60 backdrop-blur-xs"
              onClick={() => setIsSqlReferenceOpen(false)}
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-3xl border border-gray-200 shadow-2xl overflow-hidden pointer-events-auto h-[85vh] flex flex-col"
            >
              <div className="p-6 md:p-8 bg-brand-black text-white flex items-center justify-between border-b border-gray-800 shrink-0">
                <div className="flex items-center gap-3">
                  <Database className="w-6 h-6 text-brand-orange" />
                  <div>
                    <h3 className="font-black text-sm uppercase tracking-widest">
                      Supabase Relational Database Architecture
                    </h3>
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider mt-0.5">
                      Perfect relational schemas & SQL triggers
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSqlReferenceOpen(false)}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-6">
                <div>
                  <h4 className="text-[11px] font-black text-brand-black uppercase tracking-widest mb-3 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-brand-orange" />{" "}
                    Relational Table Design
                  </h4>
                  <p className="text-[12px] text-gray-500 leading-relaxed mb-4">
                    This database model features structured relationships
                    between custom product metadata, variants, categories, and
                    bulk inventories. See the SQL blueprint below to establish
                    this inside your real-world Supabase or PostgreSQL console:
                  </p>
                  <pre className="bg-gray-950 text-emerald-400 p-5 rounded-none font-mono text-[11px] leading-relaxed overflow-x-auto border border-gray-800 shadow-inner">
                    {SUPABASE_PRODUCTS_SCHEMA}
                  </pre>
                </div>

                <div>
                  <h4 className="text-[11px] font-black text-brand-black uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Code className="w-4 h-4 text-brand-orange" /> Complex Joins
                    & Live Auto-Stock Functions
                  </h4>
                  <p className="text-[12px] text-gray-500 leading-relaxed mb-4">
                    This function ensures that adjusting a specific variant size
                    or color stock triggers an automatic summation of total
                    product inventory instantly. Run these queries inside
                    Supabase:
                  </p>
                  <pre className="bg-gray-950 text-amber-400 p-5 rounded-none font-mono text-[11px] leading-relaxed overflow-x-auto border border-gray-800 shadow-inner">
                    {SUPABASE_PRODUCTS_QUERIES}
                  </pre>
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end shrink-0">
                <button
                  onClick={() => setIsSqlReferenceOpen(false)}
                  className="bg-brand-black text-white px-8 py-4 text-[11px] font-bold uppercase tracking-widest hover:bg-brand-orange transition-colors cursor-pointer"
                >
                  Close Schema Console
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRODUCT DETAILS DIALOG SHEET */}
      <AnimatePresence>
        {isDetailsOpen && selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-black/60 backdrop-blur-xs"
              onClick={() => setIsDetailsOpen(false)}
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-4xl border border-gray-200 shadow-2xl overflow-hidden pointer-events-auto h-[85vh] flex flex-col"
            >
              <div className="p-6 md:p-8 bg-gray-50 border-b border-gray-100 flex items-center justify-between shrink-0">
                <div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1">
                    Product Details View
                  </span>
                  <h3 className="font-black text-base uppercase tracking-widest text-brand-black">
                    {selectedProduct.name}
                  </h3>
                </div>
                <button
                  onClick={() => setIsDetailsOpen(false)}
                  className="p-2 text-gray-400 hover:text-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 md:p-8 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column: Image Gallery */}
                  <div className="space-y-4">
                    <div className="aspect-[3/4] bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden">
                      <img
                        src={
                          selectedProduct.images[activeImageIndex] ||
                          selectedProduct.images[0] ||
                          PLACEHOLDER_IMAGES[0]
                        }
                        alt={selectedProduct.name}
                        className="object-cover w-full h-full"
                      />
                    </div>
                    {/* Image thumbnails */}
                    {selectedProduct.images &&
                      selectedProduct.images.length > 1 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedProduct.images.map((img, idx) => (
                            <button
                              key={idx}
                              onClick={() => setActiveImageIndex(idx)}
                              className={`w-16 h-16 border bg-gray-50 flex items-center justify-center overflow-hidden transition-all ${
                                activeImageIndex === idx
                                  ? "border-brand-orange ring-1 ring-brand-orange"
                                  : "border-gray-200 hover:border-gray-400"
                              }`}
                            >
                              <img
                                src={img}
                                alt="thumbnail"
                                className="object-cover w-full h-full"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                  </div>

                  {/* Right Column: Detailed Info Breakdown */}
                  <div className="space-y-6">
                    <div className="border-b border-gray-100 pb-4 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-brand-black text-white">
                          {selectedProduct.category}
                        </span>
                        {selectedProduct.isNew && (
                          <span className="inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-white border border-gray-200 text-gray-500">
                            New Arrival
                          </span>
                        )}
                        {selectedProduct.isBestSeller && (
                          <span className="inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-brand-black text-white">
                            Best Seller
                          </span>
                        )}
                      </div>
                      <h4 className="font-black text-xl text-brand-black tracking-tight">
                        {selectedProduct.name}
                      </h4>
                      <p className="font-mono text-xs text-gray-400 font-bold uppercase tracking-widest">
                        SKU CODE:{" "}
                        <span className="text-brand-black">
                          {selectedProduct.sku}
                        </span>
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                        Price Breakdown
                      </span>
                      <div className="flex items-baseline gap-3">
                        {selectedProduct.discountPrice ? (
                          <>
                            <span className="font-mono text-2xl font-black text-brand-black">
                              {selectedProduct.discountPrice.toLocaleString()}{" "}
                              BDT
                            </span>
                            <span className="font-mono text-sm text-gray-400 line-through">
                              {selectedProduct.price.toLocaleString()} BDT
                            </span>
                            <span className="text-[10px] text-green-600 font-black uppercase tracking-widest bg-green-50 px-2 py-1 border border-green-100">
                              SAVE{" "}
                              {(
                                selectedProduct.price -
                                selectedProduct.discountPrice
                              ).toLocaleString()}{" "}
                              BDT
                            </span>
                          </>
                        ) : (
                          <span className="font-mono text-2xl font-black text-brand-black">
                            {selectedProduct.price.toLocaleString()} BDT
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 bg-gray-50 p-4 border border-gray-100">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">
                        Live Stock Information
                      </span>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-brand-orange" />
                          <span className="font-mono font-bold text-sm text-brand-black">
                            {selectedProduct.stock} Units on hand
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() =>
                              handleQuickStockAdjust(selectedProduct.id, -5)
                            }
                            className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase"
                          >
                            -5
                          </button>
                          <button
                            onClick={() =>
                              handleQuickStockAdjust(selectedProduct.id, 5)
                            }
                            className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase"
                          >
                            +5
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                        Specifications & Description
                      </span>
                      <p className="text-[12px] text-gray-500 leading-relaxed font-medium">
                        {selectedProduct.description ||
                          "No detailed specifications entered yet."}
                      </p>
                    </div>

                    {/* Relational Variant Lists */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                        Simulated Relational Variants (
                        {selectedProduct.variants?.length || 0})
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedProduct.variants &&
                          selectedProduct.variants.map((v, i) => (
                            <div
                              key={i}
                              className="bg-gray-50/50 p-2.5 border border-gray-100/80 flex flex-col gap-1"
                            >
                              <span className="text-[11px] font-black uppercase text-brand-black">
                                {v.size && `Size: ${v.size}`}{" "}
                                {v.color && `• Color: ${v.color}`}
                              </span>
                              <div className="flex items-center justify-between text-[10px] font-medium text-gray-400 font-mono">
                                <span>{v.sku}</span>
                                <div className="flex items-center gap-2">
                                  {v.price_override !== undefined &&
                                    v.price_override !== null && (
                                      <span className="text-brand-orange font-bold font-sans">
                                        ৳{v.price_override}
                                      </span>
                                    )}
                                  <span className="font-bold text-brand-black">
                                    {v.stock_quantity ?? v.stock ?? 0} pcs
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8 bg-gray-50 border-t border-gray-100 flex justify-between shrink-0">
                <button
                  onClick={() => handleDeleteProduct(selectedProduct.id)}
                  className="bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Delete Item
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setIsDetailsOpen(false);
                      handleOpenEditForm(selectedProduct);
                    }}
                    className="border border-brand-black text-brand-black px-6 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-brand-black hover:text-white transition-all cursor-pointer"
                  >
                    Edit Specifications
                  </button>
                  <button
                    onClick={() => setIsDetailsOpen(false)}
                    className="bg-brand-black text-white px-8 py-4 text-[11px] font-bold uppercase tracking-widest hover:bg-brand-orange transition-colors cursor-pointer"
                  >
                    Close Details
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE / EDIT FORM DIALOG */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-black/60 backdrop-blur-xs"
              onClick={() => setIsFormOpen(false)}
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-4xl border border-gray-200 shadow-2xl overflow-hidden pointer-events-auto h-[90vh] flex flex-col"
            >
              <div className="p-6 md:p-8 bg-brand-black text-white flex items-center justify-between shrink-0 border-b border-gray-800">
                <div className="flex items-center gap-3">
                  <Tag className="w-5 h-5 text-brand-orange" />
                  <div>
                    <h3 className="font-black text-sm uppercase tracking-widest">
                      {formMode === "create"
                        ? "Add New Product"
                        : "Edit Product Specifications"}
                    </h3>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">
                      Establishes record entries across products, images, and
                      variants tables
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveProductForm}
                className="overflow-y-auto flex-1 p-6 md:p-8 space-y-6 text-left"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Form: Basic Specs */}
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-2">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Slim-fit Premium Linen Punjabi"
                        className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-medium outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 text-black"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-2">
                          Unique SKU *
                        </label>
                        <input
                          type="text"
                          value={formSku}
                          onChange={(e) => setFormSku(e.target.value)}
                          placeholder="e.g. PJB-LN-09"
                          className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-medium font-mono outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 text-black"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-2">
                          Total Inventory Stock (Calculated)
                        </label>
                        <div className="w-full bg-gray-100 border border-gray-200 p-4 text-[13px] font-bold text-gray-700 font-mono">
                          {formStock} pcs (Auto-sync)
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-2">
                          Regular Price (BDT) *
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={formPrice}
                          onChange={(e) => setFormPrice(Number(e.target.value))}
                          placeholder="e.g. 1800"
                          className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-medium outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 text-black"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-2">
                          Discount Price (BDT, Optional)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={formDiscountPrice || ""}
                          onChange={(e) =>
                            setFormDiscountPrice(
                              e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            )
                          }
                          placeholder="e.g. 1650"
                          className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-medium outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 text-black"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-2">
                          Category Selector *
                        </label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-bold uppercase tracking-wide outline-none focus:border-brand-orange text-black"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-2">
                          Catalog Status *
                        </label>
                        <select
                          value={formStatus}
                          onChange={(e) => setFormStatus(e.target.value as any)}
                          className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-bold uppercase tracking-wide outline-none focus:border-brand-orange text-black"
                        >
                          <option value="Active">Active / Visible</option>
                          <option value="Inactive">Inactive / Hidden</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-2">
                      <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-3">
                        Flags
                      </label>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          className={`px-6 py-3 border font-bold text-[11px] uppercase tracking-wider transition-colors ${formStock > 0 ? "bg-brand-black border-brand-black text-white" : "bg-white border-gray-200 text-gray-400"}`}
                          disabled
                        >
                          {formStock > 0 ? "✓ IN STOCK" : "OUT OF STOCK"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormIsNew(!formIsNew)}
                          className={`px-6 py-3 border font-bold text-[11px] uppercase tracking-wider transition-colors ${formIsNew ? "bg-brand-black border-brand-black text-white" : "bg-white border-gray-200 text-gray-400 hover:border-gray-300"}`}
                        >
                          {formIsNew ? "✓ NEW ARRIVAL" : "NEW ARRIVAL"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormIsBestSeller(!formIsBestSeller)}
                          className={`px-6 py-3 border font-bold text-[11px] uppercase tracking-wider transition-colors ${formIsBestSeller ? "bg-brand-black border-brand-black text-white" : "bg-white border-gray-200 text-gray-400 hover:border-gray-300"}`}
                        >
                          {formIsBestSeller ? "✓ BEST SELLER" : "BEST SELLER"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Form: Images and Variants */}
                  <div className="space-y-6">
                    {/* Images Section */}
                    <div className="space-y-3">
                      <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest">
                        Product Images *
                      </label>
                      <div className="flex gap-2">
                        <label className="flex-1 bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-gray-500 cursor-pointer hover:bg-gray-100 transition-colors flex items-center justify-center">
                          <span className="flex items-center gap-2">
                            <Plus className="w-4 h-4" /> Upload Image
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {/* Display image queue */}
                      <div className="grid grid-cols-4 gap-2 pt-2">
                        {formImages.map((img, idx) => (
                          <div
                            key={idx}
                            className="aspect-square bg-gray-50 border border-gray-200 relative group overflow-hidden"
                          >
                            <img
                              src={img}
                              alt="Preview"
                              className="object-cover w-full h-full"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-sm transition-all cursor-pointer shadow-sm"
                              title="Remove Image"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-gray-400 font-medium">
                        Add at least one product image. Hover over any thumbnail
                        to delete it.
                      </p>
                    </div>
                  </div>

                  {/* Product Description - Full Width */}
                  <div className="col-span-1 md:col-span-2 pt-2 pb-4">
                    <label className="block text-[10px] font-black text-brand-black uppercase tracking-widest mb-2">
                      Product Description & Specs
                    </label>
                    <textarea
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Write a highly descriptive, premium explanation of material weaves, styles, and dimensions..."
                      rows={4}
                      className="w-full bg-gray-50 border border-gray-200 p-4 text-[13px] font-medium outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 text-black resize-none"
                    />
                  </div>

                  {/* Matrix style UI for Variants inventory management */}
                  <div className="col-span-1 md:col-span-2 border-t border-gray-200 pt-6 space-y-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-[12px] font-black text-gray-500 uppercase tracking-widest">
                        Size & Color Variants
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          setFormVariants((prev) => [
                            ...prev,
                            {
                              id: `v-${formSku || "EH"}-${Date.now()}-custom`,
                              size: "One Size",
                              color: "Default",
                              stock: 0,
                              stock_quantity: 0,
                              sku: `${formSku || "EH-SKU"}-CUSTOM-${Date.now().toString().slice(-4)}`,
                            },
                          ]);
                        }}
                        className="text-brand-orange hover:text-orange-600 text-[11px] font-bold uppercase tracking-widest transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Variant
                      </button>
                    </div>

                    <div className="border-t border-gray-100 pt-2">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="py-3 pr-3 text-[10px] font-black uppercase tracking-wider text-gray-400 w-1/4">
                              Size
                            </th>
                            <th className="py-3 px-3 text-[10px] font-black uppercase tracking-wider text-gray-400 w-1/4">
                              Color
                            </th>
                            <th className="py-3 px-3 text-[10px] font-black uppercase tracking-wider text-gray-400 w-1/4">
                              SKU *
                            </th>
                            <th className="py-3 px-3 text-[10px] font-black uppercase tracking-wider text-gray-400 w-1/4">
                              Stock *
                            </th>
                            <th className="py-3 pl-3 text-[10px] font-black uppercase tracking-wider text-gray-400 w-12 text-center"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {formVariants.map((v, idx) => (
                            <tr key={v.id || idx}>
                              <td className="py-2 pr-2">
                                <input
                                  type="text"
                                  value={v.size || ""}
                                  onChange={(e) => {
                                    setFormVariants((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? { ...item, size: e.target.value }
                                          : item,
                                      ),
                                    );
                                  }}
                                  placeholder="Size"
                                  className="w-full bg-white border border-gray-200 p-2 text-xs outline-none focus:border-brand-orange text-black"
                                />
                              </td>
                              <td className="p-2">
                                <input
                                  type="text"
                                  value={v.color || ""}
                                  onChange={(e) => {
                                    setFormVariants((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? { ...item, color: e.target.value }
                                          : item,
                                      ),
                                    );
                                  }}
                                  placeholder="Color"
                                  className="w-full bg-white border border-gray-200 p-2 text-xs outline-none focus:border-brand-orange text-black"
                                />
                              </td>
                              <td className="p-2">
                                <input
                                  type="text"
                                  value={v.sku || ""}
                                  onChange={(e) => {
                                    const updatedVal = e.target.value;
                                    setFormVariants((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? { ...item, sku: updatedVal }
                                          : item,
                                      ),
                                    );
                                  }}
                                  className="w-full bg-white border border-gray-200 p-2 text-xs font-mono outline-none focus:border-brand-orange text-black"
                                  placeholder="SKU"
                                  required
                                />
                              </td>
                              <td className="p-2">
                                <input
                                  type="number"
                                  min="0"
                                  value={v.stock_quantity}
                                  onChange={(e) => {
                                    const updatedStock = Math.max(
                                      0,
                                      Number(e.target.value),
                                    );
                                    setFormVariants((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? {
                                              ...item,
                                              stock_quantity: updatedStock,
                                              stock: updatedStock,
                                            }
                                          : item,
                                      ),
                                    );
                                  }}
                                  className="w-full bg-white border border-gray-200 p-2 text-xs outline-none focus:border-brand-orange text-black"
                                  required
                                />
                              </td>
                              <td className="py-2 pl-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormVariants((prev) =>
                                      prev.filter((_, i) => i !== idx),
                                    );
                                  }}
                                  className="text-gray-300 hover:text-red-500 transition-colors p-2 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4 mx-auto" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 mt-8 -mx-6 md:-mx-8 -mb-6 md:-mb-8 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="border border-brand-black text-brand-black px-8 py-4 text-[11px] font-bold uppercase tracking-widest hover:bg-brand-black hover:text-white transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-black hover:bg-brand-orange text-white px-10 py-4 text-[11px] font-bold uppercase tracking-widest transition-colors cursor-pointer shadow-lg"
                  >
                    {formMode === "create"
                      ? "Create Product"
                      : "Save Specifications"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
