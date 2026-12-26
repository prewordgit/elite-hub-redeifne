import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { useLanguage } from "../../context/LanguageContext";
import { Container, SectionHeader } from "../ui/HomePrimitives";
import imgOversized from "../../assets/images/oversized_fits_archive_1782639554826.jpg";
import imgGraphicTees from "../../assets/images/graphic_tees_archive_1782639566173.jpg";
import imgHoodies from "../../assets/images/street_hoodies_archive_1782639575453.jpg";
import imgBottoms from "../../assets/images/elite_bottoms_archive_1782639588129.jpg";
import imgAccessories from "../../assets/images/essential_caps_archive_1782639599940.jpg";

export function VisualCatalogue() {
  const { language } = useLanguage();
  const bn = language === "bn";
  const cards = [
    { id: "oversized", category: "Oversized", title: bn ? "ওভারসাইজড ফিটস" : "Oversized Fits", image: imgOversized, shape: "eh-category-large" },
    { id: "tees", category: "T-Shirts", title: bn ? "গ্রাফিক টিজ" : "Graphic Tees", image: imgGraphicTees, shape: "" },
    { id: "hoodies", category: "Hoodies", title: bn ? "স্ট্রিট হুডিজ" : "Street Hoodies", image: imgHoodies, shape: "" },
    { id: "bottoms", category: "Bottoms", title: bn ? "এলিট বটমস" : "Elite Bottoms", image: imgBottoms, shape: "eh-category-wide" },
    { id: "accessories", category: "Accessories", title: bn ? "ক্যাপস ও ব্যাগস" : "Caps & Bags", image: imgAccessories, shape: "eh-category-wide" },
  ];
  return (
    <section className="eh-section eh-catalogue">
      <Container>
        <SectionHeader title={bn ? "ক্যাটাগরি অনুযায়ী শপ করুন" : "Shop by category"} subtitle={bn ? "আপনার পছন্দের স্টাইল খুঁজে নিন।" : "Find your fit."} />
        <div className="eh-category-grid">
          {cards.map((card, index) => (
            <motion.div key={card.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: index * 0.06 }} className={`eh-category-card ${card.shape}`}>
              <Link to={`/search?category=${card.category}`} aria-label={card.title}>
                <img src={card.image} alt={card.title} />
                <span>{card.title}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
