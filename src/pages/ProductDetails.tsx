import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from 'react-helmet-async';
import { MOCK_PRODUCTS, Product } from "../data/mockData";
import { formatPrice } from "../lib/utils";
import { useCart } from "../context/CartContext";
import { motion } from "motion/react";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  Truck,
  RefreshCw,
  Search,
  X,
  Ruler,
} from "lucide-react";
import { ProductCard } from "../components/ui/ProductCard";
import { SizeGuide } from "../components/ui/SizeGuide";

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();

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

  const product = products.find((p) => p.id === id);
  const { addToCart } = useCart();
  
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colors?.[0] || "",
  );
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [mainImage, setMainImage] = useState<string>(
    product?.images?.[0] || "",
  );

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-2xl uppercase tracking-widest">
        Product not found
      </div>
    );
  }

  // ... (relatedProducts, otherProducts logic etc)

  // ...

  // Find matching variant based on selections
  const selectedVariant = product?.variants?.find(
    (v) =>
      (v.color === selectedColor ||
        (!v.color && selectedColor === "Default")) &&
      (v.size === selectedSize || (!v.size && selectedSize === "One Size")),
  );

  // Check if size is in stock for the selected color
  const isSizeAvailable = (size: string) => {
    if (!product || !product.variants || product.variants.length === 0)
      return true;
    const match = product.variants.find(
      (v) =>
        (v.color === selectedColor ||
          (!v.color && selectedColor === "Default")) &&
        (v.size === size || (!v.size && size === "One Size")),
    );
    if (!match) return false;
    return (match.stock_quantity ?? match.stock ?? 0) > 0;
  };

  // Check if a color is available at all (or for the selected size if size is selected first)
  const isColorAvailable = (color: string) => {
    if (!product || !product.variants || product.variants.length === 0)
      return true;
    if (!selectedSize) {
      return product.variants.some(
        (v) =>
          (v.color === color || (!v.color && color === "Default")) &&
          (v.stock_quantity ?? v.stock ?? 0) > 0,
      );
    }
    const match = product.variants.find(
      (v) =>
        (v.color === color || (!v.color && color === "Default")) &&
        (v.size === selectedSize || (!v.size && selectedSize === "One Size")),
    );
    if (!match) return false;
    return (match.stock_quantity ?? match.stock ?? 0) > 0;
  };

  const currentPrice = selectedVariant?.price_override ?? product?.price ?? 0;
  const currentStock = selectedVariant
    ? (selectedVariant.stock_quantity ?? selectedVariant.stock ?? 0)
    : selectedSize
      ? 0
      : (product?.stock ?? 0);

  const originalPrice =
    product && product.price > currentPrice
      ? product.price
      : product && !selectedVariant?.price_override
        ? Math.round(product.price * 1.2)
        : 0;

  const discountPercentage =
    originalPrice && originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

  const isOutOfStock = selectedSize
    ? currentStock <= 0
    : (product?.stock ?? 0) <= 0;

  const isButtonDisabled =
    isOutOfStock || (product && !product.inStock) || !selectedSize;

  const buttonText = !selectedSize
    ? "Select Size"
    : isOutOfStock
      ? "Out of Stock"
      : "Add To Cart";

  // Size Guide state
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // Zoom feature states
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZoomed, setIsZoomed] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalZoom, setModalZoom] = useState(false);
  const [modalZoomPos, setModalZoomPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const handleMouseEnter = () => {
    setIsZoomed(true);
  };

  const handleMouseLeave = () => {
    setIsZoomed(false);
  };

  const handleModalMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setModalZoomPos({ x, y });
  };

  useEffect(() => {
    if (product) {
      setSelectedSize("");
      setSelectedColor(product.colors[0] || "");
      setMainImage(product.images[0] || "");
      setError(null);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-2xl uppercase tracking-widest">
        Product not found
      </div>
    );
  }

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const otherProducts = products.filter((p) => p.id !== product.id);
  const carouselRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const { scrollLeft, clientWidth } = carouselRef.current;
      const scrollAmount = clientWidth * 0.75;
      const scrollTo =
        direction === "left"
          ? scrollLeft - scrollAmount
          : scrollLeft + scrollAmount;
      carouselRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    setError(null);
  };

  const handleAddToCart = () => {
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      setError("Please select a size first!");
      return;
    }
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      setError("Please select a color first!");
      return;
    }
    if (isOutOfStock) {
      setError("This variant combination is currently out of stock!");
      return;
    }
    setError(null);
    addToCart(product, selectedSize, selectedColor, quantity);
  };

  return (
    <main className="product-detail-page flex-grow bg-white text-[#1a1a1a]">
      <Helmet>
        <title>{product.name} | Elite Hub</title>
        <meta name="description" content={`Buy ${product.name} at Elite Hub. Explore our premium collection of streetwear.`} />
      </Helmet>
      <div className="product-detail-container max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="product-breadcrumb flex items-center gap-2 text-sm text-slate-400 mb-7">
          <Link to="/" className="hover:text-slate-900 transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-slate-600">Product Detail</span>
        </nav>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start mb-20">
          {/* Left Column: Image Gallery */}
          <div className="product-gallery flex flex-col gap-4 items-start w-full">
            {/* Thumbnails */}
            <div className="product-thumbnails grid grid-cols-4 gap-3 overflow-x-auto w-full shrink-0 no-scrollbar order-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setMainImage(img)}
                  className={`w-full aspect-square rounded-xl bg-slate-100 overflow-hidden border transition-all ${mainImage === img ? "border-slate-900" : "border-transparent opacity-75 hover:opacity-100"}`}
                >
                  <img
                    src={img}
                    alt={`${product.name} variant ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Main Image */}
            <div
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onClick={() => setIsModalOpen(true)}
              className="product-main-image w-full flex-1 bg-slate-100 overflow-hidden aspect-[4/5] sm:aspect-square cursor-zoom-in relative order-1 group rounded-2xl select-none"
            >
              <motion.img
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={mainImage}
                src={mainImage}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-100 ease-out"
                style={{
                  transform: isZoomed ? "scale(2.2)" : "scale(1)",
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                }}
              />
              <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md text-brand-black px-4 py-2 rounded-full text-[11px] font-bold tracking-widest uppercase flex items-center gap-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity shadow-sm border border-gray-100">
                <Search className="w-3.5 h-3.5" />
                <span>Click to zoom</span>
              </div>
            </div>
          </div>

          {/* Right Column: Fabrilife-Style Buy Box */}
          <div className="product-info flex flex-col justify-start w-full lg:pl-2">
            <span className="inline-flex w-fit items-center rounded-full border border-slate-200 px-4 py-1.5 text-xs font-medium text-slate-600 mb-4">{product.category}</span>
            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold mb-4 leading-tight tracking-tight text-[#1a1a1a]">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mb-8">
              <span className="text-2xl lg:text-[28px] font-bold text-[#1a1a1a]">
                ৳ {currentPrice}
              </span>
              {product.price > currentPrice && (
                <span className="text-[15px] text-gray-400 line-through mt-1.5">
                  ৳ {product.price}
                </span>
              )}
              {!selectedVariant?.price_override && (
                <span className="text-[15px] text-gray-400 line-through mt-1.5">
                  ৳ {Math.round(product.price * 1.2)}
                </span>
              )}
              {discountPercentage > 0 && (
                <span className="text-[11px] font-bold bg-red-50 text-red-500 px-2 py-0.5 rounded-sm mt-1.5">
                  {discountPercentage}% OFF
                </span>
              )}
            </div>

            <div className="space-y-6">
              {/* Size */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-[13px] font-medium text-gray-800">
                    Select Size:
                  </h3>
                  <button
                    onClick={() => setIsSizeGuideOpen(!isSizeGuideOpen)}
                    className="text-[11px] font-bold tracking-wider text-brand-orange hover:text-black uppercase flex items-center gap-1.5 transition-colors cursor-pointer animate-pulse"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    {isSizeGuideOpen ? "Hide Size Guide" : "Size Guide"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        onClick={() => handleSizeSelect(size)}
                        className={`min-w-[55px] h-[40px] px-4 rounded-full flex flex-col items-center justify-center text-[13px] transition-all relative ${
                          isSelected
                            ? "border border-black bg-black text-white font-semibold cursor-pointer"
                            : "border border-transparent bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                        }`}
                      >
                        <span className="font-semibold">{size}</span>
                      </button>
                    );
                  })}
                </div>
                {isSizeGuideOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <SizeGuide
                      category={product.category}
                      productName={product.name}
                    />
                  </motion.div>
                )}
              </div>

              {/* Color (Optional if product has colors) */}
              <div>
                <h3 className="text-[13px] font-medium text-gray-800 mb-3">
                  Color:{" "}
                  <span className="text-[#1a1a1a] capitalize ml-1">
                    {selectedColor}
                  </span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const isSelected = selectedColor === color;
                    return (
                      <button
                        key={color}
                        onClick={() => {
                          setSelectedColor(color);
                          setError(null);
                        }}
                        className={`px-5 h-[40px] rounded-full text-[13px] font-medium capitalize transition-all relative flex flex-col items-center justify-center ${
                          isSelected
                            ? "border border-black bg-black text-white font-semibold cursor-pointer"
                            : "border border-gray-300 bg-white text-gray-600 hover:border-gray-400 cursor-pointer"
                        }`}
                      >
                        <span>{color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CTA */}
              <div className="pt-2">
                {error && (
                  <div className="text-sm font-semibold text-red-500 bg-red-50 border border-red-200 rounded p-2.5 mb-4">
                    ⚠️ {error}
                  </div>
                )}
                {selectedSize && (
                  <div className="mb-4 text-xs font-semibold text-gray-500 font-mono">
                    {isOutOfStock ? (
                      <span className="text-red-500">
                        ❌ Out of Stock for {selectedColor} ({selectedSize})
                      </span>
                    ) : currentStock <= 10 ? (
                      <span className="text-red-500 font-bold">
                        ⚠️ Only {currentStock} items left in stock for{" "}
                        {selectedColor} ({selectedSize})!
                      </span>
                    ) : (
                      <span className="text-green-600">
                        ✔ In Stock for {selectedColor} ({selectedSize})
                      </span>
                    )}
                  </div>
                )}
                <div className="product-cta-row flex flex-col sm:flex-row gap-3 mb-6">
                  {/* Quantity */}
                  <div className="product-quantity flex items-center border-0 bg-slate-100 rounded-full min-w-[120px] h-[44px]">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-10 h-full flex items-center justify-center text-xl font-bold hover:bg-gray-50"
                    >
                      −
                    </button>
                    <span className="flex-1 text-center font-semibold text-[14px]">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="w-10 h-full flex items-center justify-center text-xl font-bold hover:bg-gray-50"
                    >
                      +
                    </button>
                  </div>

                  {/* Add To Cart Button */}
                  <button
                    onClick={handleAddToCart}
                    disabled={isButtonDisabled && selectedSize !== ""}
                    className={`flex-1 flex items-center justify-center h-[44px] text-[14px] font-semibold transition-all rounded-full ${
                      !isButtonDisabled
                        ? "bg-black text-white hover:bg-slate-800 cursor-pointer"
                        : selectedSize === ""
                          ? "bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300"
                    }`}
                  >
                    {!isOutOfStock && selectedSize && (
                      <span className="mr-2 text-xl font-normal leading-none">
                        +
                      </span>
                    )}
                    {buttonText}
                  </button>
                </div>

                <div className="mt-6 border border-slate-200 rounded-2xl p-5 bg-white shadow-none">
                  <h4 className="text-[13px] font-semibold text-[#1a1a1a] mb-3 flex items-center gap-2">
                    <span className="text-green-600">✔</span> Easy Returns &
                    Exchange
                  </h4>
                  <div className="flex flex-col sm:flex-row justify-between text-[11px] text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      </span>
                      <span>7 Days Return</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      </span>
                      <span>Free return shipping*</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      </span>
                      <span>Instant refund</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Details Text */}
              <div className="border-t border-slate-200 mt-8 pt-7">
                <p className="text-[13px] text-gray-600 leading-relaxed mb-6">
                  The stretchable jeans' casual style is emphasized by the
                  genuine garment-washed effects and whiskering. Due to the
                  high-stretch fabric and organic cotton construction, these
                  jeans are a hit and are easy to wear all day.
                </p>
                <h3 className="text-[13px] font-semibold text-[#1a1a1a] mb-3">
                  Features:
                </h3>
                <ul className="space-y-2 text-[13px] text-gray-600 list-disc pl-5 font-normal">
                  <li>
                    Rope-Dyed, sanforized, mid-weight, ringspun slub selvedge
                    denim
                  </li>
                  <li>Stretchable and extra-soft to the touch</li>
                  <li>
                    Five-pocket design with a comfortable label on the waist
                  </li>
                  <li>Straight fit, excellent stretch, and recovery</li>
                  <li>Will not shrink</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pt-16 border-t border-slate-200">
            <h2 className="text-xl font-medium mb-8 text-[#1a1a1a]">
              Frequently Bought Together
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
              {relatedProducts.map((fp) => (
                <ProductCard key={fp.id} product={fp} />
              ))}
            </div>
          </section>
        )}

        {/* You may also like Slider Carousel */}
        {otherProducts.length > 0 && (
          <section className="pt-16 mt-16 border-t border-slate-200">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-medium text-[#1a1a1a]">
                You May Also Like
              </h2>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => scroll("left")}
                  className="w-10 h-10 rounded-full border border-gray-300 bg-white flex items-center justify-center hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-700" />
                </button>
                <button
                  onClick={() => scroll("right")}
                  className="w-10 h-10 rounded-full border border-gray-300 bg-white flex items-center justify-center hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="w-5 h-5 text-gray-700" />
                </button>
              </div>
            </div>
            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-6 no-scrollbar"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {otherProducts.map((tp) => (
                <div
                  key={tp.id}
                  className="w-[200px] sm:w-[240px] md:w-[280px] snap-start flex-shrink-0"
                >
                  <ProductCard product={tp} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Interactive Lightbox / Full-Screen Zoom Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 backdrop-blur-md transition-opacity"
          onClick={() => setIsModalOpen(false)}
        >
          {/* Header Controls */}
          <div
            className="flex items-center justify-between p-6 w-full text-white z-15 select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-semibold text-sm tracking-wide text-gray-300">
              {product.name} — Variant {product.images.indexOf(mainImage) + 1}{" "}
              of {product.images.length}
            </span>
            <button
              onClick={() => {
                setIsModalOpen(false);
                setModalZoom(false);
              }}
              className="p-2 hover:bg-white/10 rounded-full transition-colors active:scale-95"
              aria-label="Close panel"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Active Centered Content Area */}
          <div className="flex-1 flex items-center justify-center relative px-4 select-none">
            {/* Left Gallery Switch Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                const currentIndex = product.images.indexOf(mainImage);
                const prevIndex =
                  (currentIndex - 1 + product.images.length) %
                  product.images.length;
                setMainImage(product.images[prevIndex]);
                setModalZoom(false);
              }}
              className="absolute left-4 md:left-8 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-90 transition-all shadow-lg z-20 border border-white/5"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Central Box with Magnifier toggle */}
            <div
              className="h-[60vh] sm:h-[70vh] aspect-[3/4] overflow-hidden rounded-xl bg-black relative group shadow-2xl transition-all border border-white/10"
              style={{ cursor: modalZoom ? "zoom-out" : "zoom-in" }}
              onMouseMove={handleModalMouseMove}
              onMouseEnter={() => setModalZoom(true)}
              onMouseLeave={() => setModalZoom(false)}
              onClick={(e) => {
                e.stopPropagation();
                setModalZoom(!modalZoom);
              }}
            >
              <img
                src={mainImage}
                alt={product.name}
                className="w-full h-full object-contain pointer-events-none select-none transition-transform duration-100 ease-out"
                style={{
                  transform: modalZoom ? "scale(2.5)" : "scale(1)",
                  transformOrigin: `${modalZoomPos.x}% ${modalZoomPos.y}%`,
                }}
              />
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md text-white/90 px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-wider flex items-center gap-2 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
                <span>
                  {modalZoom
                    ? "Move mouse to inspect details"
                    : "Move cursor over image to zoom 2.5x"}
                </span>
              </div>
            </div>

            {/* Right Gallery Switch Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                const currentIndex = product.images.indexOf(mainImage);
                const nextIndex = (currentIndex + 1) % product.images.length;
                setMainImage(product.images[nextIndex]);
                setModalZoom(false);
              }}
              className="absolute right-4 md:right-8 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-90 transition-all shadow-lg z-20 border border-white/5"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Footer Gallery Variant Thumbnails */}
          <div
            className="py-6 flex justify-center gap-3 bg-black/30 border-t border-white/5 w-full select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => {
                  setMainImage(img);
                  setModalZoom(false);
                }}
                className={`w-14 h-18 bg-gray-950 rounded overflow-hidden border-2 transition-all ${mainImage === img ? "border-brand-orange scale-105" : "border-transparent opacity-50 hover:opacity-100"}`}
              >
                <img
                  src={img}
                  alt="thumbnail"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
