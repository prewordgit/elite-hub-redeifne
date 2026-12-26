import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'bn';

export const TRANSLATIONS = {
  en: {
    // Navbar
    new_arrivals: "New Arrivals",
    shop_all: "Shop All",
    t_shirts: "T-Shirts",
    hoodies: "Hoodies",
    search_placeholder: "Search products...",
    sign_in: "Sign In / Register",
    all_categories: "All Categories",
    member_exclusive: "Member Exclusive",
    join_club: "Join the Club",
    discount_text: "Get 15% OFF your first order",
    announcement: "Free Shipping on orders above 2500 BDT • Delivery within 48 Hours",
    
    // Home Page
    hero_title: "Wear The Confidence.",
    hero_subtitle: "Premium streetwear crafted for the modern individual.",
    shop_now_btn: "Shop New Arrivals",
    new_arrivals_heading: "NEW ARRIVALS",
    explore_collection: "Explore our latest drops and elevate your style.",
    view_details: "View Details",
    add_to_cart: "Add to Cart",
    
    // Footer
    about_desc: "Elite Hub is Bangladesh's premium streetwear brand, bridging urban aesthetics with premium comfort and quality.",
    footer_shop: "Shop",
    footer_support: "Support",
    footer_newsletter: "Newsletter",
    newsletter_desc: "Subscribe to receive early access to new drops, sales, and events.",
    newsletter_placeholder: "Enter your email",
    subscribe_btn: "Subscribe",
    rights_reserved: "© 2026 ELITE HUB. All rights reserved.",
    crafted_by: "Designed with pride in Bangladesh.",
    
    // Support section titles in Footer
    faq: "FAQ",
    shipping_returns: "Shipping & Returns",
    track_order: "Track Order",
    contact_us: "Contact Us",
    store_locator: "Store Locator",
    
    // Shop Page
    filters: "Filters",
    items_found: "items found",
    sort_by: "Sort By",
    newest: "Newest",
    price_low_high: "Price: Low to High",
    price_high_low: "Price: High to Low",
    no_products: "No products found",
    all_products: "All Products",
    
    // Track Order Page
    track_order_title: "Track Your Order",
    track_order_desc: "Enter your registered email address or phone number to get real-time parcel updates and status.",
    email_or_phone: "Email Address or Phone Number:",
    track_btn: "Track Parcel Now",
    tracking_loading: "Sourcing Parcel Details...",
    tracking_no: "Tracking Number",
    shipment_status: "Shipment Status",
    estimated_delivery: "Estimated Delivery",
    progress_timeline: "Delivery Progress Timeline",
    shipping_info: "Shipping Information",
    delivery_address: "Delivery Address",
    courier_partner: "Courier Partner",
    items_shipment: "Items In This Shipment",
    size: "Size",
    qty: "Qty",
    advisory_title: "Tracking Delay Advisory:",
    advisory_desc: "Tracking details are synchronized as soon as our premium courier partners update their databases. If you recently placed an order and your ID displays no tracking results, please allow up to 12 hours for the system to index the initial barcode.",
    
    // FAQ Page
    faq_title: "FREQUENTLY ASKED QUESTIONS",
    faq_subtitle: "Quick, clear answers about orders, premium shipping, size fits, and hassle-free returns.",
    faq_search_placeholder: "Search FAQs (e.g. shipping, bKash, returns)...",
    still_questions: "Still have questions?",
    still_desc: "Our support team is available 24/7 to solve your queries. Feel free to contact our live support channels.",
    email_support: "Email Support",
    no_faq_match: "No FAQs matched your search",
    reset_search: "Reset Search",
    
    // Shipping Page
    shipping_policy_title: "SHIPPING & RETURNS POLICY",
    shipping_policy_subtitle: "Hassle-free shipping, dynamic delivery tracking, and smooth returns across Bangladesh.",
    inside_dhaka: "Inside Dhaka",
    outside_dhaka: "Outside Dhaka",
    key_info: "Key Information:",
    return_eligibility: "Return Eligibility",
    return_desc: "Items must be unworn, unwashed, and returned with all original tags attached and premium ELITE HUB boxes preserved.",
    damaged_items: "Damaged or Defective Items",
    damaged_desc: "If you receive a defective garment, please take a photo/video and notify us within 24 hours. We will replace it at absolutely zero cost.",
    return_instructions: "Return Instructions:",
    exceptions_title: "Important Exception Clauses",
    exceptions_desc: "Exchanges depend entirely on size availability in stock. Please always double check your specific measurements with our dynamic Size Guide before placing an order. Items purchased during clearance sales are considered final and are not eligible for exchanges or refunds unless a manufacturing defect is present.",
    shipping_delivery_hdr: "SHIPPING & DELIVERY",
    shipping_delivery_sub: "Fast and premium nationwide logistics",
    inside_dhaka_price: "BDT 80",
    inside_dhaka_desc: "Delivered within 24 - 48 hours to your doorstep.",
    outside_dhaka_price: "BDT 150",
    outside_dhaka_desc: "Delivered via premium local couriers in 3 - 5 business days.",
    shipping_key_1: "Orders placed before 2 PM are processed and handed over to courier the same day.",
    shipping_key_2: "All shipments include real-time Tracking IDs sent to your email and phone number.",
    shipping_key_3: "Cash on Delivery is fully supported for all areas inside Dhaka City.",
    easy_returns_hdr: "EASY 7-DAY RETURNS",
    easy_returns_sub: "Shop confidently with returns & exchanges",
    return_inst_1: "Drop an email to support@elitehub.com.bd or WhatsApp us.",
    return_inst_2: "Clearly state your Order ID and the exact reason for exchange or return.",
    return_inst_3: "We will arrange a courier replacement swap directly at your doorstep!",
    need_assistance_hdr: "Need immediate assistance with an active delivery?",
    need_assistance_sub: "Contact our 24/7 hotline directly or write to us on Facebook.",
    browse_faqs_btn: "Browse FAQs"
  },
  bn: {
    // Navbar
    new_arrivals: "নতুন কালেকশন",
    shop_all: "সব প্রোডাক্ট",
    t_shirts: "টি-শার্ট",
    hoodies: "হুডি",
    search_placeholder: "প্রোডাক্ট খুঁজুন...",
    sign_in: "লগইন / রেজিস্টার",
    all_categories: "সব ক্যাটাগরি",
    member_exclusive: "মেম্বার এক্সক্লুসিভ",
    join_club: "ক্লাবে যোগ দিন",
    discount_text: "আপনার প্রথম অর্ডারে ১৫% ছাড় পান",
    announcement: "২৫০০ টাকার বেশি অর্ডারে ফ্রি ডেলিভারি • ৪৮ ঘণ্টার মধ্যে ডেলিভারি",
    
    // Home Page
    hero_title: "আত্মবিশ্বাসের সাথে সাজুন।",
    hero_subtitle: "আধুনিক প্রজন্মের জন্য প্রিমিয়াম স্ট্রিটওয়্যার কালেকশন।",
    shop_now_btn: "নতুন কালেকশন দেখুন",
    new_arrivals_heading: "নতুন কালেকশন",
    explore_collection: "আমাদের সর্বশেষ কালেকশনগুলো এক্সপ্লোর করুন এবং আপনার স্টাইল উন্নত করুন।",
    view_details: "বিস্তারিত দেখুন",
    add_to_cart: "কার্টে যোগ করুন",
    
    // Footer
    about_desc: "এলিট হাব বাংলাদেশের একটি প্রিমিয়াম স্ট্রিটওয়্যার ব্র্যান্ড, যা আরবান নান্দনিকতার সাথে প্রিমিয়াম কমফোর্ট ও গুণমানকে যুক্ত করে।",
    footer_shop: "শপ",
    footer_support: "সাপোর্ট",
    footer_newsletter: "নিউজলেটার",
    newsletter_desc: "নতুন প্রোডাক্ট রিলিজ, সেল এবং ইভেন্টের তথ্য সবার আগে পেতে সাবস্ক্রাইব করুন।",
    newsletter_placeholder: "আপনার ইমেল লিখুন",
    subscribe_btn: "সাবস্ক্রাইব",
    rights_reserved: "© ২০২৬ এলিট হাব। সর্বস্বত্ব সংরক্ষিত।",
    crafted_by: "বাংলাদেশে গর্বের সাথে ডিজাইন করা হয়েছে।",
    
    // Support section titles in Footer
    faq: "এফএকিউ (প্রশ্নোত্তর)",
    shipping_returns: "শিপিং ও রিটার্ন",
    track_order: "অর্ডার ট্র্যাক",
    contact_us: "যোগাযোগ করুন",
    store_locator: "স্টোর লোকেশন",
    
    // Shop Page
    filters: "ফিল্টার",
    items_found: "টি প্রোডাক্ট পাওয়া গেছে",
    sort_by: "সর্ট করুন",
    newest: "নতুন",
    price_low_high: "মূল্য: কম থেকে বেশি",
    price_high_low: "মূল্য: বেশি থেকে কম",
    no_products: "কোনো প্রোডাক্ট পাওয়া যায়নি",
    all_products: "সব প্রোডাক্ট",
    
    // Track Order Page
    track_order_title: "আপনার অর্ডার ট্র্যাক করুন",
    track_order_desc: "রিয়েল-টাইম পার্সেল আপডেট এবং স্থিতি পেতে আপনার নিবন্ধিত ইমেল ঠিকানা বা ফোন নম্বর প্রবেশ করান।",
    email_or_phone: "ইমেল ঠিকানা বা ফোন নম্বর:",
    track_btn: "পার্সেল ট্র্যাক করুন",
    tracking_loading: "পার্সেল তথ্য খোঁজা হচ্ছে...",
    tracking_no: "ট্র্যাকিং নম্বর",
    shipment_status: "শিপমেন্ট স্ট্যাটাস",
    estimated_delivery: "সম্ভাব্য ডেলিভারি ডেট",
    progress_timeline: "ডেলিভারি প্রগ্রেস টাইমলাইন",
    shipping_info: "শিপিং তথ্য",
    delivery_address: "ডেলিভারি ঠিকানা",
    courier_partner: "কুরিয়ার পার্টনার",
    items_shipment: "এই চালানের পণ্যসমূহ",
    size: "সাইজ",
    qty: "পরিমাণ",
    advisory_title: "ট্র্যাকিং বিলম্বের পরামর্শ:",
    advisory_desc: "আমাদের প্রিমিয়াম কুরিয়ার পার্টনাররা তাদের ডেটাবেস আপডেট করার সাথে সাথেই ট্র্যাকিংয়ের বিবরণ সিঙ্ক্রোনাইজ করা হয়। আপনি যদি সম্প্রতি অর্ডার করে থাকেন এবং আপনার ট্র্যাকিং ফলাফল না দেখায়, অনুগ্রহ করে সিস্টেমকে প্রাথমিকভাবে ইন্ডেক্স করার জন্য ১২ ঘণ্টা সময় দিন।",
    
    // FAQ Page
    faq_title: "সচরাচর জিজ্ঞাসিত প্রশ্নাবলী (FAQ)",
    faq_subtitle: "অর্ডার, প্রিমিয়াম শিপিং, সাইজের মাপ এবং সহজ রিটার্ন সম্পর্কে দ্রুত ও স্পষ্ট উত্তরসমূহ।",
    faq_search_placeholder: "এফএকিউ খুঁজুন (যেমন শিপিং, বিকাশ, রিটার্ন)...",
    still_questions: "এখনও প্রশ্ন আছে?",
    still_desc: "আপনার যেকোনো প্রশ্নের সমাধানের জন্য আমাদের সাপোর্ট টিম ২৪/৭ প্রস্তুত। যেকোনো লাইভ সাপোর্ট চ্যানেলে যোগাযোগ করতে পারেন।",
    email_support: "ইমেল সাপোর্ট",
    no_faq_match: "আপনার খোঁজার সাথে কোনো এফএকিউ মেলেনি",
    reset_search: "রিসেট সার্চ",
    
    // Shipping Page
    shipping_policy_title: "শিপিং এবং রিটার্ন পলিসি",
    shipping_policy_subtitle: "সমগ্র বাংলাদেশে ঝামেলা-মুক্ত শিপিং, ডায়নামিক কুরিয়ার ট্র্যাকিং এবং সহজ রিটার্ন সুবিধা।",
    inside_dhaka: "ঢাকার ভেতরে",
    outside_dhaka: "ঢাকার বাইরে",
    key_info: "মূল তথ্য:",
    return_eligibility: "রিটার্নের যোগ্যতা",
    return_desc: "পণ্য অব্যবহৃত, না ধোয়া এবং এলিট হাবের প্রিমিয়াম বক্স সহ মূল ট্যাগ সংযুক্ত অবস্থায় ফেরত দিতে হবে।",
    damaged_items: "ত্রুটিপূর্ণ পণ্য",
    damaged_desc: "আপনি যদি কোনো ত্রুটিপূর্ণ পোশাক পেয়ে থাকেন, অনুগ্রহ করে ২৪ ঘণ্টার মধ্যে আমাদের ছবি/ভিডিও সহ জানান। আমরা কোনো খরচ ছাড়াই পণ্যটি বদলে দেব।",
    return_instructions: "রিটার্ন নির্দেশাবলী:",
    exceptions_title: "গুরুত্বপূর্ণ ব্যতিক্রমী শর্তাবলী",
    exceptions_desc: "সাইজ বদলানো স্টক থাকার ওপর নির্ভর করে। অর্ডার দেওয়ার আগে অনুগ্রহ করে আপনার সাইজের মাপ আমাদের সাইজ গাইডের সাথে মিলিয়ে নিন। ডিসকাউন্ট সেলের পণ্য ফেরত বা বদলানো যাবে না, যদি না পণ্যটিতে কোনো প্রস্তুতকারক ত্রুটি থাকে।",
    shipping_delivery_hdr: "শিপিং এবং ডেলিভারি",
    shipping_delivery_sub: "সমগ্র বাংলাদেশে দ্রুত ও প্রিমিয়াম ডেলিভারি সুবিধা",
    inside_dhaka_price: "৮০ টাকা",
    inside_dhaka_desc: "২৪ - ৪৮ ঘণ্টার মধ্যে আপনার ঠিকানায় ডেলিভারি।",
    outside_dhaka_price: "১৫০ টাকা",
    outside_dhaka_desc: "৩ - ৫ কর্মদিবসের মধ্যে কুরিয়ারের মাধ্যমে ডেলিভারি।",
    shipping_key_1: "দুপুর ২টার আগে করা অর্ডারগুলো একই দিনে প্রসেস করে কুরিয়ারে হস্তান্তর করা হয়।",
    shipping_key_2: "সব অর্ডারের সাথে রিয়েল-টাইম ট্র্যাকিং আইডি ইমেল এবং ফোনে পাঠানো হয়।",
    shipping_key_3: "ঢাকা সিটির ভেতরে ক্যাশ অন ডেলিভারি সম্পূর্ণভাবে প্রযোজ্য।",
    easy_returns_hdr: "সহজ ৭ দিনের রিটার্ন",
    easy_returns_sub: "রিটার্ন ও এক্সচেঞ্জ সুবিধার সাথে নিশ্চিন্তে শপিং করুন",
    return_inst_1: "support@elitehub.com.bd-এ ইমেল করুন অথবা আমাদের হোয়াটসঅ্যাপ করুন।",
    return_inst_2: "আপনার অর্ডার নম্বর এবং রিটার্ন বা এক্সচেঞ্জের সঠিক কারণ উল্লেখ করুন।",
    return_inst_3: "আমরা সরাসরি আপনার ঠিকানায় এক্সচেঞ্জ বা রিটার্ন প্রোডাক্ট কুরিয়ারের মাধ্যমে বদলে দেব!",
    need_assistance_hdr: "চলতি ডেলিভারি নিয়ে জরুরি কোনো সহায়তা প্রয়োজন?",
    need_assistance_sub: "আমাদের ২৪/৭ হটলাইনে সরাসরি যোগাযোগ করুন অথবা ফেসবুকে মেসেজ দিন।",
    browse_faqs_btn: "এফএকিউ দেখুন"
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof TRANSLATIONS.en) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('elite_hub_lang');
    return (saved === 'en' || saved === 'bn') ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('elite_hub_lang', lang);
  };

  const t = (key: keyof typeof TRANSLATIONS.en): string => {
    return TRANSLATIONS[language][key] || TRANSLATIONS.en[key] || '';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
