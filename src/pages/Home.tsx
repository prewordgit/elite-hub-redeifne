import { useState } from "react";
import { motion } from "motion/react";
import { Helmet } from 'react-helmet-async';
import { MOCK_PRODUCTS } from "../data/mockData";
import { ProductCard } from "../components/ui/ProductCard";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import heroBg from "../assets/images/regenerated_image_1779280886569.jpg";
import { useLanguage } from "../context/LanguageContext";
import {
  AnimateFade,
  AnimateSlideUp,
  AnimateStagger,
  AnimateStaggerItem,
  MotionButton,
} from "../components/ui/MotionComponents";
import { VisualCatalogue } from "../components/shop/VisualCatalogue";

export function Home() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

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

  const featured = products.slice(0, 4);
  const bestSellers = products.slice(4, 8);

  return (
    <main className="home-page">
      <Helmet>
        <title>Elite Hub | Premium Streetwear in Bangladesh</title>
        <meta name="description" content="Elite Hub is Bangladesh's premium streetwear brand, bridging urban aesthetics with premium comfort and quality. Shop the latest collection of T-shirts, hoodies, and more." />
      </Helmet>
      {/* Hero Section */}
      <section className="relative h-[68vh] min-h-[520px] max-h-[720px] bg-gray-100 flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <motion.img
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
            src={heroBg}
            alt="Fashion Hero"
            className="w-full h-full object-cover object-center opacity-90 grayscale-[20%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-black/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full">
          <AnimateSlideUp delay={0.1}>
            <div className="max-w-xl text-white">
              <h1 className="text-6xl md:text-8xl font-black mb-6 leading-none italic tracking-tighter uppercase flex flex-col text-left">
                <span>REDEFINE</span>
                <span>
                  YOUR <span className="text-brand-orange">ELITE HUB.</span>
                </span>
              </h1>
              <p className="text-[13px] md:text-[14px] font-semibold mb-8 max-w-md text-gray-300 tracking-wide uppercase leading-relaxed">
                {t("hero_subtitle")}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/search?category=New">
                  <MotionButton
                    variant="accent"
                    className="flex items-center justify-center gap-2"
                  >
                    {t("shop_now_btn")}{" "}
                    <ArrowRight className="w-4 h-4 stroke-[2]" />
                  </MotionButton>
                </Link>
              </div>
            </div>
          </AnimateSlideUp>
        </div>
      </section>

      {/* Categories Banner */}
      <section className="border-b border-slate-100 bg-white py-3 md:py-4">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-nowrap items-center justify-center font-bold text-[9px] sm:text-[10px] md:text-[11px] uppercase tracking-widest gap-x-2 sm:gap-x-4 md:gap-x-8 text-gray-500 overflow-hidden">
            <Link
              to="/search?category=T-Shirts"
              className="whitespace-nowrap hover:text-brand-orange transition-colors"
            >
              T-Shirts
            </Link>
            <span className="text-gray-300 select-none">•</span>
            <Link
              to="/search?category=Hoodies"
              className="whitespace-nowrap hover:text-brand-orange transition-colors"
            >
              Hoodies
            </Link>
            <span className="text-gray-300 select-none">•</span>
            <Link
              to="/search?category=Bottoms"
              className="whitespace-nowrap hover:text-brand-orange transition-colors"
            >
              Bottoms
            </Link>
            <span className="text-gray-300 select-none">•</span>
            <Link
              to="/search?category=Outerwear"
              className="whitespace-nowrap hover:text-brand-orange transition-colors"
            >
              Outerwear
            </Link>
          </div>
        </div>
      </section>

      {/* Visual Archive Catalogue */}
      <VisualCatalogue />

      {/* Featured Collection */}
      <section className="home-collection pt-10 md:pt-12 pb-12 md:pb-14 max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex justify-between items-end mb-8 md:mb-10 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-wider">
              {t("new_arrivals_heading")}
            </h2>
            <p className="text-gray-400 mt-1 text-[12px] font-medium uppercase tracking-widest">
              {t("explore_collection")}
            </p>
          </div>
          <Link
            to="/search?category=New"
            className="hidden md:flex items-center gap-2 font-bold hover:text-brand-orange transition-colors uppercase tracking-[0.2em] text-[10px]"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <AnimateStagger className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {featured.map((product) => (
            <AnimateStaggerItem key={product.id}>
              <ProductCard product={product} />
            </AnimateStaggerItem>
          ))}
        </AnimateStagger>

        <div className="mt-12 md:hidden">
          <Link
            to="/search?category=New"
            className="flex items-center justify-center gap-2 font-bold hover:text-brand-orange transition-colors uppercase tracking-[0.2em] text-[10px] py-4 border border-brand-black w-full"
          >
            View All
          </Link>
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="home-promo pt-8 md:pt-10 pb-12 md:pb-14 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <AnimateFade className="relative bg-[#0d0d0d] rounded-3xl text-white overflow-hidden flex flex-col items-center justify-center text-center py-14 px-6 md:py-20 md:px-12 border border-gray-800">
          <span className="bg-brand-orange/10 border border-brand-orange/20 text-brand-orange inline-block px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-[10px] mb-5 w-fit mx-auto">
            Limited Time Offer
          </span>
          <h2 className="text-4xl md:text-6xl font-black mb-4 leading-tight tracking-tighter uppercase mx-auto max-w-2xl">
            Get <span className="text-brand-orange">20% Off</span> Your
            <br />
            First Order
          </h2>
          <p className="mb-8 text-gray-400 text-[14px] md:text-[15px] font-medium leading-relaxed max-w-lg mx-auto">
            Sign up for our newsletter and receive exclusive access to new
            releases, limited editions, and special promotions directly to your
            inbox.
          </p>

          {isSubscribed ? (
            <div className="bg-brand-orange/10 border border-brand-orange/30 rounded-xl p-8 max-w-md mx-auto w-full animate-in fade-in zoom-in duration-500">
              <p className="text-[15px] text-white leading-relaxed">
                Thank you! Your 20% discount code is:{" "}
                <span className="font-bold text-brand-orange text-lg mx-1">
                  ELITE20
                </span>
                .<br />
                Copy and use it at checkout!
              </p>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto w-full">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="bg-transparent border border-gray-700 rounded-xl px-5 py-4 text-[14px] focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange flex-1 transition-all text-white placeholder-gray-500 font-medium"
              />
              <MotionButton
                onClick={() => email && setIsSubscribed(true)}
                disabled={!email}
                variant="none"
                className="bg-white text-brand-black px-8 py-4 rounded-xl text-[13px] font-bold uppercase tracking-widest hover:bg-brand-orange hover:text-white transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Get Code
              </MotionButton>
            </div>
          )}
        </AnimateFade>
      </section>

      {/* Best Sellers */}
      <section className="home-collection pt-10 md:pt-12 pb-14 md:pb-16 max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex justify-between items-end mb-8 md:mb-10 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-wider">
              BEST SELLERS
            </h2>
            <p className="text-gray-400 mt-1 text-[12px] font-medium uppercase tracking-widest">
              The pieces everyone is talking about.
            </p>
          </div>
        </div>

        <AnimateStagger className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {bestSellers.map((product) => (
            <AnimateStaggerItem key={product.id}>
              <ProductCard product={product} />
            </AnimateStaggerItem>
          ))}
        </AnimateStagger>
      </section>
    </main>
  );
}
