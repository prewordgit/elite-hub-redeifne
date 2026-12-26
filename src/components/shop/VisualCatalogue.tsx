import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { useLanguage } from "../../context/LanguageContext";

// Import generated premium images
import imgOversized from "../../assets/images/oversized_fits_archive_1782639554826.jpg";
import imgGraphicTees from "../../assets/images/graphic_tees_archive_1782639566173.jpg";
import imgHoodies from "../../assets/images/street_hoodies_archive_1782639575453.jpg";
import imgBottoms from "../../assets/images/elite_bottoms_archive_1782639588129.jpg";
import imgAccessories from "../../assets/images/essential_caps_archive_1782639599940.jpg";

export function VisualCatalogue() {
  const { language } = useLanguage();

  const isEn = language === "en";

  const content = {
    badge: isEn ? "Visual Catalogue" : "ভিজ্যুয়াল ক্যাটালগ",
    title: isEn ? "Explore Our Archive" : "আমাদের আর্কাইভ",
    subtitle: isEn
      ? "DURABLE, HEAVYWEIGHT ESSENTIALS CATALOGUED BY FITS, SILHOUETTES, AND LOCAL STREET DESIGN PARAMETERS."
      : "ডিউরেবল, হেভিওয়েট এসেনশিয়ালস - ফিটস, সিলুয়েটস এবং লোকাল স্ট্রিট ডিজাইন প্যারামিটারে ক্যাটালগড।",
    cards: [
      {
        id: "oversized",
        category: "Oversized",
        tag: isEn ? "Relaxed & Boxy" : "রিল্যাক্সড এবং বক্সি",
        title: isEn ? "Oversized Fits" : "ওভারসাইজড ফিটস",
        image: imgOversized,
        colSpan: "md:col-span-2",
        aspect: "aspect-[3/2] md:aspect-[1.8/1]"
      },
      {
        id: "tees",
        category: "T-Shirts",
        tag: isEn ? "Heavyweight Prints" : "হেভিওয়েট প্রিন্টস",
        title: isEn ? "Graphic Tees" : "গ্রাফিক টিজ",
        image: imgGraphicTees,
        colSpan: "md:col-span-1",
        aspect: "aspect-[3/4]"
      },
      {
        id: "hoodies",
        category: "Hoodies",
        tag: isEn ? "Elite Combed Cotton" : "এলিট কম্বড কটন",
        title: isEn ? "Street Hoodies" : "স্ট্রিট হুডিজ",
        image: imgHoodies,
        colSpan: "md:col-span-1",
        aspect: "aspect-[3/4]"
      },
      {
        id: "bottoms",
        category: "Bottoms",
        tag: isEn ? "Tailored Streetwear" : "টেইলরড স্ট্রিটওয়্যার",
        title: isEn ? "Elite Bottoms" : "এলিট বটমস",
        image: imgBottoms,
        colSpan: "md:col-span-2",
        aspect: "aspect-[3/2] md:aspect-[1.8/1]"
      },
      {
        id: "accessories",
        category: "Accessories",
        tag: isEn ? "Street Accessories" : "স্ট্রিট এক্সেসরিজ",
        title: isEn ? "Essential Caps & Bags" : "এসেনশিয়াল ক্যাপস ও ব্যাগস",
        image: imgAccessories,
        colSpan: "md:col-span-2",
        aspect: "aspect-[3/2] md:aspect-[1.8/1]"
      }
    ]
  };

  return (
    <section id="visual-catalogue" className="pt-8 md:pt-10 pb-8 md:pb-10 px-4 md:px-8 max-w-7xl mx-auto w-full font-sans select-none">
      {/* HEADER */}
      <div className="flex flex-col items-center text-center mb-6 md:mb-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="inline-block px-4 py-1.5 rounded-full border border-brand-orange/20 bg-brand-orange/[0.04] text-brand-orange text-[9px] md:text-[10px] font-black uppercase tracking-[0.25em] mb-2 shadow-sm"
        >
          {content.badge}
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-gray-900 uppercase mb-2"
        >
          {content.title}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl text-[11px] md:text-[12px] font-black text-gray-400 uppercase tracking-[0.08em] leading-relaxed px-4"
        >
          {content.subtitle}
        </motion.p>
      </div>

      {/* ASYMMETRICAL GRID LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-5">
        {content.cards.map((card, i) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            className={`${card.colSpan} relative rounded-3xl overflow-hidden group shadow-lg border border-gray-100 bg-gray-50 flex flex-col justify-end ${card.aspect}`}
          >
            {/* LINK WRAPPER */}
            <Link to={`/search?category=${card.category}`} className="absolute inset-0 block z-20">
              {/* IMAGE WITH PREMIUM GRADIENTS */}
              <div className="absolute inset-0 z-0 overflow-hidden bg-black">
                <img
                  src={card.image}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-all duration-700 ease-out grayscale-[100%] group-hover:grayscale-[20%] group-hover:scale-105 opacity-90"
                />
                {/* BLACK GRADIENT OVERLAY */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-500 opacity-95 group-hover:opacity-100" />
              </div>

              {/* CARD DETAILS */}
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 z-10">
                <span className="text-brand-orange text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] mb-1.5 block">
                  {card.tag}
                </span>
                
                <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-wide flex items-center">
                  <span>{card.title}</span>
                  <span className="text-brand-orange ml-2.5 transition-all duration-300 transform group-hover:translate-x-1.5 group-hover:scale-110 inline-block font-black">
                    →
                  </span>
                </h3>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
