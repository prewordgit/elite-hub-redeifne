import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Search, Menu, User, X, ChevronDown } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useState } from "react";
import { CATEGORIES } from "../../data/mockData";
import { Logo } from "../ui/Logo";
import { useLanguage } from "../../context/LanguageContext";
import { motion } from "motion/react";

export function Navbar() {
  const { cartCount, setIsCartOpen } = useCart();
  const { language, setLanguage, t } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isPanjabiOpen, setIsPanjabiOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden transition-all duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 transform ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} md:hidden transition-transform duration-300 ease-in-out w-[85%] max-w-[360px] bg-white z-[70] h-full flex flex-col shadow-2xl`}
      >
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <span className="text-xl font-black tracking-tight italic flex items-center">
            <Logo className="w-7 h-7 mr-2.5" />
            ELITE HUB<span className="text-brand-orange">.</span>
          </span>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-gray-600 hover:text-black p-1.5 hover:bg-gray-50 rounded-lg transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col space-y-8 text-brand-black">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder={t("search_placeholder")}
              className="w-full bg-gray-50 border border-gray-100 text-[13px] py-3.5 pl-4 pr-11 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange transition-all placeholder-gray-600 font-medium"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (e.currentTarget.value.trim()) {
                    const val = e.currentTarget.value.trim();
                    setIsMobileMenuOpen(false);
                    navigate(`/search?q=${encodeURIComponent(val)}`);
                    e.currentTarget.value = "";
                  } else {
                    setIsMobileMenuOpen(false);
                    navigate(`/search`);
                  }
                }
              }}
            />
            <Search className="w-4 h-4 absolute right-4 text-gray-600 pointer-events-none" />
          </div>

          <section>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 mb-4 border-l-2 border-brand-orange pl-2">
              Categories
            </h3>
            <ul className="space-y-3 text-[13px] font-semibold text-[#1A1A1A]">
              <li>
                <Link
                  to="/search"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block hover:text-brand-orange transition-colors py-1"
                >
                  {t("all_categories")}
                </Link>
              </li>
              {CATEGORIES.map((category) => {
                if (category === "Casual Panjabi") return null;

                if (category === "Premium Panjabi") {
                  return (
                    <li key="Panjabi">
                      <button
                        type="button"
                        onClick={() => setIsPanjabiOpen((open) => !open)}
                        aria-expanded={isPanjabiOpen}
                        className="w-full flex items-center justify-between hover:text-brand-orange transition-colors py-1 capitalize text-left"
                      >
                        <span>Panjabi</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-300 ${isPanjabiOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                      <motion.div
                        initial={false}
                        animate={{
                          height: isPanjabiOpen ? "auto" : 0,
                          opacity: isPanjabiOpen ? 1 : 0,
                        }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <ul className="pl-4 pt-2 space-y-2 border-l border-gray-200 ml-1.5">
                          {["Premium Panjabi", "Casual Panjabi"].map((panjabiCategory) => (
                            <li key={panjabiCategory}>
                              <Link
                                to={`/search?category=${panjabiCategory}`}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="block py-1 text-[12px] font-medium text-gray-700 hover:text-brand-orange transition-colors capitalize"
                              >
                                {panjabiCategory}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    </li>
                  );
                }

                return (
                  <li key={category}>
                    <Link
                      to={`/search?category=${category}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block hover:text-brand-orange transition-colors py-1 capitalize"
                    >
                      {category}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="pt-4 border-t border-gray-100">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4 border-l-2 border-brand-orange pl-2">
              Account
            </h3>
            <ul className="space-y-4 text-[#1A1A1A]">
              <li>
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 text-[13px] font-semibold text-[#1A1A1A] hover:text-brand-orange transition-colors py-1"
                >
                  <User className="w-4 h-4 text-gray-600" /> {t("sign_in")}
                </Link>
              </li>
              <li className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-600">
                  Language / ভাষা
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setLanguage("en")}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${language === "en" ? "bg-black text-white shadow-sm" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                  >
                    EN
                  </button>
                  <button
                    onClick={() => setLanguage("bn")}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${language === "bn" ? "bg-black text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                  >
                    বাং
                  </button>
                </div>
              </li>
            </ul>
          </section>

          <section className="pt-4 border-t border-gray-100">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4 border-l-2 border-brand-orange pl-2">
              Support & Track
            </h3>
            <ul className="space-y-3 text-[13px] font-semibold text-gray-600">
              <li>
                <Link
                  to="/track-order"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block hover:text-brand-orange transition-colors py-1"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block hover:text-brand-orange transition-colors py-1"
                >
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block hover:text-brand-orange transition-colors py-1"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* PRE-HEADER / ANNOUNCEMENT MARQUEE */}
      <div className="bg-brand-black text-white text-[9px] md:text-[10px] uppercase tracking-[0.2em] py-2 md:py-2.5 overflow-hidden font-bold border-b border-white/5 relative flex items-center select-none">
        <motion.div
          className="flex whitespace-nowrap"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            ease: "linear",
            duration: 25,
            repeat: Infinity,
          }}
        >
          <div className="flex shrink-0 items-center gap-12 pr-12">
            <span>{t("announcement")}</span>
            <span className="text-brand-orange text-xs">•</span>
            <span>{t("announcement")}</span>
            <span className="text-brand-orange text-xs">•</span>
            <span>{t("announcement")}</span>
            <span className="text-brand-orange text-xs">•</span>
          </div>
          <div className="flex shrink-0 items-center gap-12 pr-12">
            <span>{t("announcement")}</span>
            <span className="text-brand-orange text-xs">•</span>
            <span>{t("announcement")}</span>
            <span className="text-brand-orange text-xs">•</span>
            <span>{t("announcement")}</span>
            <span className="text-brand-orange text-xs">•</span>
          </div>
        </motion.div>
      </div>

      {/* MAIN HEADER WITH GLASSMORPHISM */}
      <header className="site-header border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur-md z-50 transition-all duration-300 shadow-none">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-2.5 md:py-3 flex items-center justify-between gap-4 w-full relative min-h-[58px]">
          
          {isMobileSearchOpen ? (
            <div className="flex flex-1 items-center animate-in fade-in zoom-in-95 duration-200">
              <Search className="w-4.5 h-4.5 text-gray-400 mr-2.5 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder={t("search_placeholder")}
                className="flex-1 bg-transparent border-none text-[13px] py-2 px-0 focus:outline-none focus:ring-0 font-medium text-gray-800 placeholder-gray-400"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    if (e.currentTarget.value.trim()) {
                      const val = e.currentTarget.value.trim();
                      setIsMobileSearchOpen(false);
                      navigate(`/search?q=${encodeURIComponent(val)}`);
                    } else {
                      setIsMobileSearchOpen(false);
                      navigate(`/search`);
                    }
                  }
                }}
              />
              <button
                onClick={() => setIsMobileSearchOpen(false)}
                className="p-1.5 text-gray-400 hover:text-brand-black hover:bg-gray-50 rounded-lg transition-all shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              {/* Left Side: Mobile Menu Button & Desktop Links */}
              <div className="flex items-center flex-1 justify-start">
                
                {/* Mobile Menu & Search Icon Group */}
                <div className="flex items-center md:hidden gap-1.5">
                  <button
                    className="text-brand-black p-1.5 hover:bg-gray-50 rounded-lg transition-all"
                    onClick={() => setIsMobileMenuOpen(true)}
                    aria-label="Toggle Menu"
                  >
                    <Menu className="h-5.5 w-5.5" />
                  </button>
                  <button
                    onClick={() => setIsMobileSearchOpen(true)}
                    className="text-brand-black p-1.5 hover:bg-gray-50 rounded-lg hover:text-brand-orange transition-all"
                    aria-label="Open Search"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                </div>

                {/* Desktop Navigation Links */}
                <nav className="hidden md:flex items-center gap-5 lg:gap-7 ml-48 text-[10.5px] font-extrabold uppercase tracking-[0.2em] text-gray-600">
                  <Link
                    to="/search?category=New"
                    className="hover:text-brand-orange transition-all duration-300 relative py-1.5 group"
                  >
                    <span>{t("new_arrivals")}</span>
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-brand-orange scale-x-100 transition-transform duration-300"></span>
                  </Link>
                  <Link
                    to="/search"
                    className="hover:text-brand-orange transition-all duration-300 relative py-1.5 group"
                  >
                    <span>{t("shop_all")}</span>
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-brand-orange scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                  </Link>
                  <Link
                    to="/search?category=T-Shirts"
                    className="hover:text-brand-orange transition-all duration-300 relative py-1.5 group"
                  >
                    <span>{t("t_shirts")}</span>
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-brand-orange scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                  </Link>
                  <Link
                    to="/search?category=Hoodies"
                    className="hover:text-brand-orange transition-all duration-300 relative py-1.5 group"
                  >
                    <span>{t("hoodies")}</span>
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-brand-orange scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                  </Link>
                </nav>
              </div>

              {/* Center Side: Logo */}
              <div className="site-logo flex items-center justify-center absolute left-4 md:left-8 transform-none">
                <Link
                  to="/"
                  className="text-[18px] md:text-[22px] font-black tracking-tighter italic flex items-center whitespace-nowrap group"
                >
                  <Logo className="w-7 h-7 md:w-8.5 md:h-8.5 mr-2 md:mr-2.5 transition-transform duration-500 group-hover:rotate-12" />
                  <span className="text-gray-950">ELITE HUB</span>
                  <span className="text-brand-orange">.</span>
                </Link>
              </div>

              {/* Right Side: Search Input, Language, Account & Cart */}
              <div className="flex items-center justify-end flex-1 gap-3.5 md:gap-5">
                
                {/* Desktop Minimal Search bar */}
                <div className="header-search hidden xl:flex relative items-center w-[min(34vw,440px)]">
                  <input
                    type="text"
                    placeholder={t("search_placeholder")}
                    className="w-full bg-slate-100 hover:bg-slate-200 focus:bg-slate-100 border border-transparent focus:border-slate-200 text-[13px] py-3 pl-5 pr-12 rounded-full focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all duration-300 font-medium placeholder-slate-500"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        if (e.currentTarget.value.trim()) {
                          const val = e.currentTarget.value.trim();
                          navigate(`/search?q=${encodeURIComponent(val)}`);
                          e.currentTarget.value = "";
                        } else {
                          navigate(`/search`);
                        }
                      }
                    }}
                  />
                  <Search className="w-4 h-4 absolute right-5 text-slate-500 pointer-events-none" />
                </div>

                <div className="flex items-center gap-2.5 md:gap-4">
                  {/* Desktop Language Switcher Pill */}
                  <div className="hidden md:flex items-center border border-gray-100 rounded-full p-0.5 bg-gray-50 text-[9px] font-extrabold tracking-wider shadow-inner">
                    <button
                      onClick={() => setLanguage("en")}
                      className={`px-2.5 py-1 rounded-full transition-all duration-200 ${language === "en" ? "bg-black text-white shadow-sm" : "text-gray-400 hover:text-black"}`}
                    >
                      EN
                    </button>
                    <button
                      onClick={() => setLanguage("bn")}
                      className={`px-2.5 py-1 rounded-full transition-all duration-200 ${language === "bn" ? "bg-black text-white shadow-sm" : "text-gray-400 hover:text-black"}`}
                    >
                      বাং
                    </button>
                  </div>

                  {/* Account link */}
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-brand-orange p-1.5 hover:bg-gray-50 rounded-lg transition-all"
                    title="My Account"
                  >
                    <User className="w-5.5 h-5.5" />
                  </Link>

                  {/* Shopping Cart Trigger */}
                  <button
                    className="relative p-1.5 hover:bg-gray-50 rounded-lg text-gray-700 hover:text-brand-orange transition-all focus:outline-none"
                    onClick={() => setIsCartOpen(true)}
                    title="Shopping Cart"
                  >
                    <ShoppingBag className="w-5.5 h-5.5" />
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-brand-orange text-white text-[8px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold shadow-md border border-white animate-pulse">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </div>

              </div>
            </>
          )}
        </div>
      </header>
    </>
  );
}
