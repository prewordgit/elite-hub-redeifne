import React, { useState } from 'react';
import { Search, Package, MapPin, Truck, Calendar, Clock, CheckCircle2, ShieldCheck, HelpCircle, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

interface TrackedOrder {
  id: string;
  status: 'placed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered';
  date: string;
  estimatedDelivery: string;
  carrier: string;
  trackingNumber: string;
  shippingAddress: string;
  items: Array<{ name: string; qty: number; size: string; price: number }>;
}

export function TrackOrder() {
  const { t, language } = useLanguage();
  const [emailOrPhone, setEmailOrPhone] = useState(() => localStorage.getItem('last_checkout_phone') || '');
  const [searchResult, setSearchResult] = useState<TrackedOrder | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrPhone) return;

    setIsLoading(true);
    
    // Simulate real database lookup latency
    setTimeout(() => {
      // 1. Try to find from localStorage
      let foundOrder: TrackedOrder | null = null;
      try {
        const storedOrdersJson = localStorage.getItem('elite_orders');
        if (storedOrdersJson) {
          const storedOrders = JSON.parse(storedOrdersJson);
          const matched = storedOrders.find((ord: any) => 
            ord.customerEmail?.toLowerCase() === emailOrPhone.toLowerCase() ||
            ord.customerPhone?.replace(/\D/g, '') === emailOrPhone.replace(/\D/g, '')
          );
          if (matched) {
            foundOrder = {
              id: matched.id,
              status: matched.status || 'placed',
              date: matched.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
              estimatedDelivery: matched.estimatedDelivery || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
              carrier: matched.carrier || 'Steadfast Delivery Service',
              trackingNumber: matched.trackingNumber || `SF-${Math.floor(100000 + Math.random() * 900000)}`,
              shippingAddress: matched.shippingAddress,
              items: matched.items
            };
          }
        }
      } catch (err) {
        console.error("Error reading stored orders:", err);
      }

      if (foundOrder) {
        setSearchResult(foundOrder);
        setHasSearched(true);
        setIsLoading(false);
        return;
      }

      // Seed details dynamically based on input or use beautiful defaults
      const cleanPhone = emailOrPhone.replace(/\D/g, '');
      const seedNum = cleanPhone && cleanPhone.length >= 4 ? cleanPhone.slice(-4) : Math.floor(1000 + Math.random() * 9000);
      const formattedId = `EH-${seedNum}`;
      
      const mockResult: TrackedOrder = {
        id: formattedId,
        status: 'shipped', // Default status to showcase in-transit tracker nicely
        date: 'June 21, 2026',
        estimatedDelivery: 'June 24, 2026',
        carrier: 'Steadfast Delivery Service',
        trackingNumber: `SF-${Math.floor(100000 + Math.random() * 900000)}`,
        shippingAddress: 'House 14, Road 2, Sector 4, Uttara, Dhaka 1230',
        items: [
          { name: 'Elite Oversized Graphic Tee', qty: 1, size: 'L', price: 1250 },
          { name: 'Modern Cargo Trouser - Jet Black', qty: 1, size: 'M', price: 1850 },
        ]
      };

      setSearchResult(mockResult);
      setHasSearched(true);
      setIsLoading(false);
    }, 850);
  };

  const getStatusStepClass = (currentStatus: string, stepStatus: string, index: number, activeIndex: number) => {
    if (index < activeIndex) {
      return {
        bg: 'bg-brand-orange text-white border-brand-orange',
        text: 'text-gray-900 font-bold',
        line: 'bg-brand-orange'
      };
    } else if (index === activeIndex) {
      return {
        bg: 'bg-brand-orange text-white border-brand-orange animate-pulse',
        text: 'text-brand-orange font-black',
        line: 'bg-gray-200'
      };
    } else {
      return {
        bg: 'bg-white text-gray-400 border-gray-200',
        text: 'text-gray-400 font-medium',
        line: 'bg-gray-200'
      };
    }
  };

  const steps = language === 'bn' ? [
    { label: 'অর্ডার স্থাপন করা হয়েছে', desc: '২১ জুন, সকাল ১০:৩০', status: 'placed' },
    { label: 'মান যাচাই ও প্যাকেজিং সম্পন্ন', desc: '২১ জুন, বিকাল ৪:১৫', status: 'processing' },
    { label: 'কুরিয়ারে হস্তান্তর করা হয়েছে', desc: '২২ জুন, সকাল ১১:০০', status: 'shipped' },
    { label: 'ডেলিভারির জন্য বের হয়েছে', desc: '২৩ জুন, সকাল ৯:০০', status: 'out_for_delivery' },
    { label: 'ডেলিভারি সম্পন্ন', desc: 'শীঘ্রই আসছে', status: 'delivered' }
  ] : [
    { label: 'Order Placed', desc: 'June 21, 10:30 AM', status: 'placed' },
    { label: 'Quality Check & Packed', desc: 'June 21, 4:15 PM', status: 'processing' },
    { label: 'Handed to Courier', desc: 'June 22, 11:00 AM', status: 'shipped' },
    { label: 'Out for Delivery', desc: 'June 23, 9:00 AM', status: 'out_for_delivery' },
    { label: 'Delivered', desc: 'Expected soon', status: 'delivered' }
  ];

  const getActiveIndex = (status: string) => {
    switch(status) {
      case 'placed': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'out_for_delivery': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  const activeIndex = searchResult ? getActiveIndex(searchResult.status) : 0;

  return (
    <main className="bg-[#fafafa] text-black min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Page Title */}
        <div className="text-center mb-12">
          <span className="text-brand-orange text-xs font-bold tracking-[0.25em] uppercase">{language === 'bn' ? 'লাইভ ট্র্যাকার' : 'Live Tracker'}</span>
          <h1 className="text-4xl font-black uppercase tracking-tight mt-2 text-black">
            {t('track_order_title')}
          </h1>
          <p className="text-gray-500 text-[14px] font-medium max-w-lg mx-auto mt-3">
            {t('track_order_desc')}
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm max-w-xl mx-auto mb-12">
          <form onSubmit={handleTrack} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">
                {t('email_or_phone')}
              </label>
              <input
                required
                type="text"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder={language === 'bn' ? 'যেমন: support@elitehub.com.bd অথবা 017xxxxxxxx' : 'e.g. support@elitehub.com.bd or 017xxxxxxxx'}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-5 py-4 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-brand-orange text-gray-800 placeholder-gray-400"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-black text-white text-xs font-bold tracking-widest uppercase py-4 hover:bg-brand-orange transition-colors flex items-center justify-center gap-2 relative overflow-hidden rounded-lg"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t('tracking_loading')}</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>{t('track_btn')}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Tracker Outcome View */}
        <AnimatePresence mode="wait">
          {hasSearched && searchResult && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              
              {/* Order Status Header Card */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('tracking_no')}</span>
                  <p className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <Package className="w-4 h-4 text-brand-orange" />
                    {searchResult.id}
                  </p>
                  <p className="text-xs text-gray-500">{language === 'bn' ? 'কুরিয়ার:' : 'Carrier:'} {searchResult.carrier}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('shipment_status')}</span>
                  <p className="text-sm font-black text-brand-orange uppercase tracking-wide">
                    {language === 'bn' ? 'কুরিয়ারে আছে' : 'IN TRANSIT'}
                  </p>
                  <p className="text-xs text-gray-500">{language === 'bn' ? 'লাইভ কোড:' : 'Live code:'} {searchResult.trackingNumber}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('estimated_delivery')}</span>
                  <p className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {searchResult.estimatedDelivery}
                  </p>
                  <p className="text-xs text-gray-500">{language === 'bn' ? 'সাধারণ কুরিয়ার সময়সীমা' : 'Standard Transit Timing'}</p>
                </div>
              </div>

              {/* Progress Steps Timeline */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-8">{t('progress_timeline')}</h3>
                
                {/* Desktop Horizontal Line Timeline */}
                <div className="hidden md:flex justify-between items-start relative pb-4">
                  {/* Background Connector Bar */}
                  <div className="absolute top-[18px] left-[40px] right-[40px] h-[3px] bg-gray-100 -z-0" />
                  {/* Filled Connector Bar */}
                  <div 
                    className="absolute top-[18px] left-[40px] h-[3px] bg-brand-orange -z-0 transition-all duration-500" 
                    style={{ width: `${(activeIndex / (steps.length - 1)) * 90}%` }}
                  />

                  {steps.map((step, index) => {
                    const classes = getStatusStepClass(searchResult.status, step.status, index, activeIndex);
                    return (
                      <div key={index} className="flex flex-col items-center text-center relative z-10 flex-1 px-2">
                        <div className={`w-9 h-9 rounded-full border-2 flex items-center justify-center font-bold text-xs transition-colors duration-300 ${classes.bg}`}>
                          {index < activeIndex ? <CheckCircle2 className="w-5 h-5 stroke-[2.5]" /> : index + 1}
                        </div>
                        <h4 className={`text-[12px] mt-4 tracking-tight ${classes.text}`}>
                          {step.label}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-1 font-medium leading-tight">
                          {step.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Mobile Vertical Steps Timeline */}
                <div className="flex md:hidden flex-col space-y-6 relative pl-4">
                  {/* Left Connector Line */}
                  <div className="absolute top-4 bottom-4 left-[27px] w-[2px] bg-gray-100" />
                  
                  {steps.map((step, index) => {
                    const classes = getStatusStepClass(searchResult.status, step.status, index, activeIndex);
                    const isPassed = index <= activeIndex;
                    return (
                      <div key={index} className="flex gap-4 items-start relative z-10">
                        <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center font-bold text-[11px] shrink-0 ${classes.bg}`}>
                          {index < activeIndex ? <CheckCircle2 className="w-4 h-4 stroke-[2.5]" /> : index + 1}
                        </div>
                        <div className="space-y-0.5 pt-0.5">
                          <h4 className={`text-[13px] font-bold ${classes.text}`}>
                            {step.label}
                          </h4>
                          <p className="text-[11px] text-gray-500">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Package Details & Recipient Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Left: Recipient & Address */}
                <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('shipping_info')}</h3>
                  <div className="space-y-3 font-medium">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4.5 h-4.5 text-gray-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-[13px] text-gray-900 font-bold">{t('delivery_address')}</p>
                        <p className="text-xs text-gray-500 leading-relaxed">{searchResult.shippingAddress}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 border-t border-gray-50 pt-3">
                      <Truck className="w-4.5 h-4.5 text-gray-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-[13px] text-gray-900 font-bold">{t('courier_partner')}</p>
                        <p className="text-xs text-gray-500 leading-relaxed">{searchResult.carrier}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Items Packed */}
                <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('items_shipment')}</h3>
                  <div className="space-y-3">
                    {searchResult.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center text-xs font-medium pb-3 border-b border-gray-50 last:border-none last:pb-0">
                        <div className="space-y-0.5">
                          <p className="text-gray-900 font-bold">{item.name}</p>
                          <p className="text-gray-400 text-[11px]">{language === 'bn' ? 'সাইজ:' : 'Size:'} <span className="font-bold text-gray-700">{item.size}</span> &bull; {language === 'bn' ? 'পরিমাণ:' : 'Qty:'} {item.qty}</p>
                        </div>
                        <span className="text-gray-900 font-bold font-mono">BDT {item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

        {/* Informative Help Alert */}
        <div className="mt-12 p-6 bg-gray-100 rounded-xl border border-gray-200/50 flex items-start gap-3">
          <Clock className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">{t('advisory_title')}</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              {t('advisory_desc')}
            </p>
          </div>
        </div>

      </div>
    </main>
  );
}
