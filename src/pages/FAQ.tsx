import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowRight, ShieldCheck, RefreshCw, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  items: FAQItem[];
}

const FAQ_DATA_EN: FAQCategory[] = [
  {
    title: "Orders & Payments",
    items: [
      {
        question: "How do I place an order on ELITE HUB?",
        answer: "Browse our premium streetwear catalog, select your size using our dynamic size guide, and click 'Add to Cart'. Go to your Cart and follow the clean step-by-step Checkout process. You can pay via secure mobile banking (bKash, Nagad), credit/debit cards, or Cash on Delivery (Dhaka only)."
      },
      {
        question: "Can I modify or cancel my order after placing it?",
        answer: "Since we strive to process and ship orders as fast as possible, you can only modify or cancel your order within 2 hours of placement. Please contact our Support Hotline at +880 1700-000000 or email us at support@elitehub.com.bd as soon as possible."
      },
      {
        question: "What payment methods do you accept?",
        answer: "We support bKash, Nagad, Visa, Mastercard, and Cash on Delivery (inside Dhaka). All digital transactions are protected with premium SSL encryption."
      }
    ]
  },
  {
    title: "Shipping & Delivery",
    items: [
      {
        question: "How much does shipping cost?",
        answer: "Standard delivery inside Dhaka is BDT 80, and delivery outside Dhaka is BDT 150. For premium express orders, special rates may apply during checkout."
      },
      {
        question: "How long does shipping take?",
        answer: "Deliveries inside Dhaka generally take 24 to 48 hours. Deliveries outside Dhaka are delivered via premium courier services within 3 to 5 business days."
      },
      {
        question: "Do you ship internationally?",
        answer: "Currently, ELITE HUB operates and delivers exclusively within Bangladesh. However, we are actively preparing international shipping options to launch in the near future."
      }
    ]
  },
  {
    title: "Returns & Exchanges",
    items: [
      {
        question: "What is your return policy?",
        answer: "We offer a flexible 7-day return policy. Items must be unworn, unwashed, and still have all original tags and premium packaging intact. If you find any manufacturing defect, we will cover the return delivery costs entirely."
      },
      {
        question: "How do I exchange an item for a different size?",
        answer: "To initiate an exchange, please visit our Support section, or send a request with your order details to support@elitehub.com.bd. We will arrange a courier pickup for your current item and ship the replacement size instantly."
      },
      {
        question: "When will I receive my refund?",
        answer: "Once we receive and inspect your returned item, refunds are processed within 3 business days. The refund will be credited directly to your original bKash, Nagad, or Bank Account."
      }
    ]
  }
];

const FAQ_DATA_BN: FAQCategory[] = [
  {
    title: "অর্ডার ও পেমেন্ট",
    items: [
      {
        question: "আমি কীভাবে এলিট হাবে একটি অর্ডার দেব?",
        answer: "আমাদের প্রিমিয়াম স্ট্রিটওয়্যার ক্যাটালগ দেখুন, আমাদের সাইজ গাইড ব্যবহার করে আপনার সাইজ নির্বাচন করুন এবং 'কার্টে যোগ করুন' ক্লিক করুন। আপনার কার্টে যান এবং সহজ ধাপে ধাপে চেকআউট সম্পন্ন করুন। আপনি বিকাশ, নগদ, ক্রেডিট/ডেবিট কার্ড বা ক্যাশ অন ডেলিভারি (শুধুমাত্র ঢাকা) এর মাধ্যমে পেমেন্ট করতে পারেন।"
      },
      {
        question: "অর্ডার দেওয়ার পর কি আমি তা পরিবর্তন বা বাতিল করতে পারি?",
        answer: "যেহেতু আমরা খুব দ্রুত অর্ডার প্রসেস এবং শিপ করার চেষ্টা করি, তাই আপনি অর্ডার দেওয়ার পর কেবল ২ ঘণ্টার মধ্যে তা পরিবর্তন বা বাতিল করতে পারবেন। অনুগ্রহ করে যত দ্রুত সম্ভব আমাদের সাপোর্ট হটলাইনে +৮৮০ ১৭০০-০০০০০০ নম্বরে যোগাযোগ করুন অথবা support@elitehub.com.bd-এ ইমেল করুন।"
      },
      {
        question: "আপনারা কোন কোন পেমেন্ট মেথড গ্রহণ করেন?",
        answer: "আমরা বিকাশ, নগদ, ভিসা, মাস্টারকার্ড এবং ক্যাশ অন ডেলিভারি (ঢাকার ভেতরে) সমর্থন করি। সকল ডিজিটাল লেনদেন প্রিমিয়াম SSL এনক্রিপশন দ্বারা সম্পূর্ণ সুরক্ষিত।"
      }
    ]
  },
  {
    title: "শিপিং ও ডেলিভারি",
    items: [
      {
        question: "শিপিং খরচ কত?",
        answer: "ঢাকার ভেতরে স্ট্যান্ডার্ড ডেলিভারি চার্জ ৮০ টাকা এবং ঢাকার বাইরে ডেলিভারি চার্জ ১৫০ টাকা। প্রিমিয়াম এক্সপ্রেস অর্ডারের জন্য চেকআউটের সময় বিশেষ চার্জ প্রযোজ্য হতে পারে।"
      },
      {
        question: "শিপিং করতে কত সময় লাগে?",
        answer: "ঢাকার ভেতরে ডেলিভারি সাধারণত ২৪ থেকে ৪৮ ঘণ্টা সময় নেয়। ঢাকার বাইরে প্রিমিয়াম কুরিয়ার সার্ভিসের মাধ্যমে ৩ থেকে ৫ কর্মদিবসের মধ্যে ডেলিভারি সম্পন্ন হয়।"
      },
      {
        question: "আপনারা কি আন্তর্জাতিকভাবে শিপ করেন?",
        answer: "বর্তমানে, এলিট হাব শুধুমাত্র বাংলাদেশের অভ্যন্তরেই পণ্য ডেলিভারি দিয়ে থাকে। তবে, আমরা অদূর ভবিষ্যতে আন্তর্জাতিক শিপিং কার্যক্রম চালু করার জন্য সক্রিয়ভাবে প্রস্তুতি নিচ্ছি।"
      }
    ]
  },
  {
    title: "রিটার্ন ও এক্সচেঞ্জ",
    items: [
      {
        question: "আপনাদের রিটার্ন পলিসি কী?",
        answer: "আমরা একটি সহজ ৭ দিনের রিটার্ন পলিসি অফার করি। পণ্য অব্যবহৃত, না ধোয়া এবং আসল ট্যাগ ও প্রিমিয়াম প্যাকেজিং অক্ষত থাকতে হবে। যদি কোনো প্রস্তুতকারক ত্রুটি থাকে, আমরা সম্পূর্ণ রিটার্ন ডেলিভারি খরচ বহন করব।"
      },
      {
        question: "আমি কীভাবে অন্য সাইজের জন্য পণ্য এক্সচেঞ্জ করব?",
        answer: "এক্সচেঞ্জ শুরু করতে, অনুগ্রহ করে আমাদের সাপোর্ট সেকশনে যান অথবা আপনার অর্ডারের বিবরণ সহ support@elitehub.com.bd-এ একটি অনুরোধ পাঠান। আমরা আপনার বর্তমান পণ্যটি কুরিয়ারের মাধ্যমে নিয়ে আসব এবং নতুন সাইজটি সাথে সাথেই পাঠিয়ে দেব।"
      },
      {
        question: "আমি কখন রিফান্ড পাব?",
        answer: "আমরা আপনার ফেরত পাঠানো পণ্যটি পেয়ে পরীক্ষা করার পর ৩ কর্মদিবসের মধ্যে রিফান্ড প্রসেস করা হবে। রিফান্ড সরাসরি আপনার মূল বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টে জমা হয়ে যাবে।"
      }
    ]
  }
];

export function FAQ() {
  const { t, language } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<number>(0);
  const [openIndexes, setOpenIndexes] = useState<Record<string, boolean>>({ "0-0": true });
  const [searchQuery, setSearchQuery] = useState("");

  const faqData = language === 'bn' ? FAQ_DATA_BN : FAQ_DATA_EN;

  const toggleAccordion = (catIdx: number, itemIdx: number) => {
    const key = `${catIdx}-${itemIdx}`;
    setOpenIndexes(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Filter FAQ items if user searches
  const filteredCategories = faqData.map((cat, catIdx) => {
    const items = cat.items.filter(
      item => 
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...cat, items, originalIdx: catIdx };
  }).filter(cat => cat.items.length > 0);

  return (
    <main className="bg-[#fafafa] text-black min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <span className="text-brand-orange text-xs font-bold tracking-[0.25em] uppercase">{language === 'bn' ? 'গ্রাহক সহায়তা ডেস্ক' : 'Customer Help Desk'}</span>
          <h1 className="text-4xl font-black uppercase tracking-tight mt-2 text-black">
            {t('faq_title')}
          </h1>
          <p className="text-gray-500 text-[14px] font-medium max-w-lg mx-auto mt-3">
            {t('faq_subtitle')}
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative mb-12 max-w-xl mx-auto">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('faq_search_placeholder')}
            className="w-full bg-white border border-gray-200 rounded-lg px-5 py-4 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-brand-orange shadow-sm text-gray-800 placeholder-gray-400"
          />
          <HelpCircle className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5 pointer-events-none" />
        </div>

        {/* Two Column Layout if categories exist */}
        {filteredCategories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Category Sidebar Navigation (Only visible if not searching to keep it clean) */}
            {!searchQuery && (
              <div className="col-span-1 space-y-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{language === 'bn' ? 'ক্যাটাগরি সমূহ' : 'Categories'}</p>
                {faqData.map((cat, idx) => {
                  const isActive = activeCategory === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveCategory(idx)}
                      className={`w-full text-left px-4 py-3 rounded text-[13px] font-bold tracking-wide uppercase transition-all flex items-center justify-between ${
                        isActive 
                          ? 'bg-black text-white shadow-sm font-semibold' 
                          : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'
                      }`}
                    >
                      <span>{cat.title}</span>
                      <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'translate-x-0.5 text-brand-orange' : 'text-gray-300'}`} />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Accordions List */}
            <div className={`${searchQuery ? 'col-span-4' : 'col-span-1 md:col-span-3'} space-y-6`}>
              {filteredCategories.map((cat, fCatIdx) => {
                // If not searching, only show the active category
                if (!searchQuery && cat.originalIdx !== activeCategory) return null;

                return (
                  <div key={fCatIdx} className="space-y-3">
                    {searchQuery && (
                      <h3 className="text-xs font-black tracking-wider text-brand-orange uppercase pt-2">
                        {cat.title}
                      </h3>
                    )}

                    <div className="space-y-3">
                      {cat.items.map((item, itemIdx) => {
                        const key = `${cat.originalIdx}-${itemIdx}`;
                        const isOpen = openIndexes[key];

                        return (
                          <div 
                            key={itemIdx} 
                            className="bg-white border border-gray-100 rounded-lg overflow-hidden shadow-sm transition-all hover:border-gray-200"
                          >
                            <button
                              type="button"
                              onClick={() => toggleAccordion(cat.originalIdx!, itemIdx)}
                              className="w-full flex justify-between items-center p-5 text-left font-bold text-[14px] text-gray-900 focus:outline-none"
                            >
                              <span className="pr-4 leading-snug">{item.question}</span>
                              <span className={`p-1.5 rounded-full border border-gray-100 shrink-0 transition-transform duration-300 ${isOpen ? 'bg-black text-white rotate-180' : 'bg-gray-50 text-gray-500'}`}>
                                <ChevronDown className="w-4 h-4" />
                              </span>
                            </button>

                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                                >
                                  <div className="px-5 pb-5 pt-1 text-[13px] text-gray-600 leading-relaxed font-medium border-t border-gray-50">
                                    {item.answer}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-gray-100 rounded-xl shadow-sm p-8 max-w-md mx-auto">
            <HelpCircle className="w-10 h-10 text-gray-300 mx-auto mb-4" />
            <h3 className="text-base font-bold text-gray-900 mb-1">{t('no_faq_match')}</h3>
            <p className="text-xs text-gray-500 mb-6">{language === 'bn' ? 'অন্যান্য শব্দ দিয়ে সার্চ করে দেখুন অথবা আমাদের গ্রাহক সেবা টিমের সাথে যোগাযোগ করুন।' : 'Try searching other tags or reach out to our dedicated client advisor support team.'}</p>
            <button
              onClick={() => setSearchQuery("")}
              className="bg-black text-white px-5 py-2.5 rounded text-xs font-bold uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              {t('reset_search')}
            </button>
          </div>
        )}

        {/* Still Need Help Box */}
        <div className="mt-16 p-8 bg-black rounded-2xl text-white flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          {/* Subtle abstract glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-brand-orange/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-1.5 relative z-10">
            <h3 className="text-lg font-black tracking-tight uppercase">{t('still_questions')}</h3>
            <p className="text-xs text-gray-400 font-medium max-w-md leading-relaxed">
              {t('still_desc')}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0 relative z-10 w-full md:w-auto">
            <Link
              to="/contact"
              className="bg-brand-orange text-white text-xs font-bold tracking-widest uppercase px-6 py-3.5 hover:bg-orange-600 transition-colors text-center w-full sm:w-auto text-[10px]"
            >
              {language === 'bn' ? 'যোগাযোগ করুন' : 'Contact Us'}
            </Link>
            <a
              href="mailto:support@elitehub.com.bd"
              className="bg-gray-900 border border-gray-800 text-white text-xs font-bold tracking-widest uppercase px-6 py-3.5 hover:bg-white hover:text-black transition-all text-center w-full sm:w-auto text-[10px]"
            >
              {t('email_support')}
            </a>
          </div>
        </div>

      </div>
    </main>
  );
}
