import { useState } from "react";
import { motion } from "motion/react";
import { Helmet } from "react-helmet-async";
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
import { Container, SectionHeader } from "../components/ui/HomePrimitives";

export function Home() {
  const { t, language } = useLanguage();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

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
  const bn = language === "bn";

  return (
    <main className="home-page">
      <Helmet>
        <title>Elite Hub | Premium Streetwear in Bangladesh</title>
        <meta name="description" content="Elite Hub is Bangladesh's premium streetwear brand, bridging urban aesthetics with premium comfort and quality. Shop the latest collection of T-shirts, hoodies, and more." />
      </Helmet>

      <section className="eh-hero">
        <div className="eh-hero-copy">
          <AnimateSlideUp delay={0.1}>
            <div className="eh-hero-copy-inner">
              <h1>{bn ? <>আপনার এলিট স্টাইল<br />নতুনভাবে সাজান।</> : <>REDEFINE YOUR<br />ELITE HUB.</>}</h1>
              <p>{bn ? "প্রতিদিনের আরাম ও আত্মবিশ্বাসের জন্য প্রিমিয়াম স্ট্রিটওয়্যার।" : "Premium streetwear built for comfort and everyday wear."}</p>
              <Link to="/search?category=New" className="eh-primary-button">
                {bn ? "নতুন কালেকশন দেখুন" : "Shop new arrivals"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </AnimateSlideUp>
        </div>
        <div className="eh-hero-image">
          <motion.img
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            src={heroBg}
            alt="Elite Hub premium streetwear"
          />
        </div>
      </section>

      <nav className="eh-category-bar" aria-label="Shop categories">
        {[
          ["T-Shirts", "T-Shirts", "টি-শার্ট"],
          ["Hoodies", "Hoodies", "হুডি"],
          ["Bottoms", "Bottoms", "বটমস"],
          ["Outerwear", "Outerwear", "আউটারওয়্যার"],
        ].map(([category, en, bnLabel]) => (
          <Link key={category} to={`/search?category=${category}`}>{bn ? bnLabel : en}</Link>
        ))}
      </nav>

      <VisualCatalogue />

      <section className="eh-section eh-products">
        <Container>
          <SectionHeader title={bn ? "নতুন কালেকশন" : "New arrivals"} subtitle={bn ? "আমাদের কালেকশনের সর্বশেষ পিসগুলো।" : "The latest pieces in the collection."} />
          <AnimateStagger className="eh-product-grid">
            {featured.map((product) => (
              <AnimateStaggerItem key={product.id}>
                <ProductCard product={product} />
              </AnimateStaggerItem>
            ))}
          </AnimateStagger>
          <Link to="/search?category=New" className="eh-text-link">{bn ? "সব দেখুন" : "View all"} <ArrowRight className="w-4 h-4" /></Link>
        </Container>
      </section>

      <section className="eh-promo-section">
        <Container>
          <AnimateFade className="eh-promo-card">
            <h2>{bn ? "আপনার প্রথম অর্ডারে ২০% ছাড়" : "Get 20% off your first order"}</h2>
            <p>{bn ? "নতুন রিলিজ এবং বিশেষ অফারের খবর পেতে সাইন আপ করুন।" : "Sign up for new releases and special offers."}</p>
            {isSubscribed ? (
              <div className="eh-promo-success">
                {bn ? "আপনার ডিসকাউন্ট কোড:" : "Your discount code:"} <strong>ELITE20</strong>
              </div>
            ) : (
              <div className="eh-promo-form">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={bn ? "আপনার ইমেইল ঠিকানা লিখুন" : "Enter your email address"}
                  aria-label={bn ? "ইমেইল ঠিকানা" : "Email address"}
                />
                <MotionButton
                  onClick={() => email && setIsSubscribed(true)}
                  disabled={!email}
                  variant="none"
                  className="eh-promo-button"
                >
                  {bn ? "কোড নিন" : "Get code"}
                </MotionButton>
              </div>
            )}
          </AnimateFade>
        </Container>
      </section>

      <section className="eh-section eh-products eh-best-sellers">
        <Container>
          <SectionHeader title={bn ? "বেস্ট সেলার" : "Best sellers"} subtitle={bn ? "সবার পছন্দের কালেকশন।" : "The pieces everyone is talking about."} />
          <AnimateStagger className="eh-product-grid">
            {bestSellers.map((product) => (
              <AnimateStaggerItem key={product.id}>
                <ProductCard product={product} />
              </AnimateStaggerItem>
            ))}
          </AnimateStagger>
        </Container>
      </section>
    </main>
  );
}
