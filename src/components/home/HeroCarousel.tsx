import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "../../context/LanguageContext";
import { getHeroBanners } from "../../data/heroBanners";

export function HeroCarousel() {
  const { language } = useLanguage();
  const banners = useMemo(
    () => getHeroBanners().filter((banner) => banner.isActive).sort((a, b) => a.order - b.order),
    [],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const activeBanner = banners[activeIndex];
  const bn = language === "bn";

  useEffect(() => {
    if (banners.length < 2) return;
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % banners.length);
    }, 4500);
    return () => window.clearInterval(interval);
  }, [banners.length]);

  useEffect(() => {
    if (activeIndex >= banners.length) setActiveIndex(0);
  }, [activeIndex, banners.length]);

  if (!activeBanner) return null;

  const move = (direction: number) => {
    setActiveIndex((current) => (current + direction + banners.length) % banners.length);
  };

  return (
    <section
      className="eh-hero eh-hero-carousel"
      aria-label="Featured collections"
      onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
        touchStartX.current = null;
      }}
    >
      <div className="eh-hero-copy">
        <div className="eh-hero-copy-inner">
          <AnimatePresence mode="wait">
            <motion.div
              className="eh-hero-slide-content"
              key={activeBanner.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <h1>{activeBanner.title}</h1>
              <p>{activeBanner.subtitle}</p>
              <Link to={activeBanner.buttonLink || "/search"} className="eh-primary-button eh-hero-cta">
                {activeBanner.buttonText || (bn ? "এখনই দেখুন" : "EXPLORE NOW")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </AnimatePresence>
          {banners.length > 1 && (
            <div className="eh-hero-pagination" aria-label="Choose banner">
              {banners.map((banner, index) => (
                <button
                  key={banner.id}
                  type="button"
                  className={index === activeIndex ? "is-active" : ""}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show banner ${index + 1}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="eh-hero-image">
        <AnimatePresence initial={false} mode="sync">
          <motion.picture
            key={activeBanner.id}
            className="eh-hero-picture"
            initial={{ opacity: 0, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.995 }}
            transition={{ opacity: { duration: 0.65, ease: "easeInOut" }, scale: { duration: 0.8, ease: "easeOut" } }}
          >
            <source media="(max-width: 767px)" srcSet={activeBanner.mobileImage || activeBanner.desktopImage} />
            <img src={activeBanner.desktopImage} alt={activeBanner.title} />
          </motion.picture>
        </AnimatePresence>
      </div>
    </section>
  );
}
