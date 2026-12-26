import React from 'react';
import { Truck, RefreshCw, CheckCircle2, ShieldAlert, ArrowRight, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export function ShippingReturns() {
  const { t, language } = useLanguage();

  return (
    <main className="bg-[#fafafa] text-black min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Page Header */}
        <div className="text-center mb-16">
          <span className="text-brand-orange text-xs font-bold tracking-[0.25em] uppercase">{language === 'bn' ? 'পলিসি ও লজিস্টিকস' : 'Policy & Logistics'}</span>
          <h1 className="text-4xl font-black uppercase tracking-tight mt-2 text-black">
            {t('shipping_policy_title')}
          </h1>
          <p className="text-gray-500 text-[14px] font-medium max-w-lg mx-auto mt-3">
            {t('shipping_policy_subtitle')}
          </p>
        </div>

        {/* Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          
          {/* Shipping Section */}
          <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center">
                <Truck className="w-5 h-5 text-brand-orange" />
              </div>
              <div>
                <h2 className="text-lg font-black uppercase tracking-tight text-gray-900">{t('shipping_delivery_hdr')}</h2>
                <p className="text-xs text-gray-400">{t('shipping_delivery_sub')}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold uppercase tracking-wide text-gray-800">{t('inside_dhaka')}</span>
                  <span className="text-xs font-black text-brand-orange bg-orange-50 px-2 py-0.5 rounded">{t('inside_dhaka_price')}</span>
                </div>
                <p className="text-[12px] text-gray-500 font-medium">{t('inside_dhaka_desc')}</p>
              </div>

              <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold uppercase tracking-wide text-gray-800">{t('outside_dhaka')}</span>
                  <span className="text-xs font-black text-brand-orange bg-orange-50 px-2 py-0.5 rounded">{t('outside_dhaka_price')}</span>
                </div>
                <p className="text-[12px] text-gray-500 font-medium">{t('outside_dhaka_desc')}</p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6 space-y-3">
              <h3 className="text-xs font-bold uppercase text-gray-800">{t('key_info')}</h3>
              <ul className="space-y-2 text-[12px] text-gray-600 font-medium">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <span>{t('shipping_key_1')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <span>{t('shipping_key_2')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <span>{t('shipping_key_3')}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Returns & Exchanges Section */}
          <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-brand-orange" />
              </div>
              <div>
                <h2 className="text-lg font-black uppercase tracking-tight text-gray-900">{t('easy_returns_hdr')}</h2>
                <p className="text-xs text-gray-400">{t('easy_returns_sub')}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-800 mb-1">{t('return_eligibility')}</h3>
                <p className="text-[12px] text-gray-500 font-medium leading-relaxed">
                  {t('return_desc')}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-800 mb-1">{t('damaged_items')}</h3>
                <p className="text-[12px] text-gray-500 font-medium leading-relaxed">
                  {t('damaged_desc')}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6 space-y-3">
              <h3 className="text-xs font-bold uppercase text-gray-800">{t('return_instructions')}</h3>
              <ul className="space-y-2 text-[12px] text-gray-600 font-medium">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <span>{t('return_inst_1')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <span>{t('return_inst_2')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <span>{t('return_inst_3')}</span>
                </li>
              </ul>
            </div>
          </div>

        </div>

        {/* Warning Policy Alert */}
        <div className="p-6 bg-amber-50 border border-amber-100 rounded-xl mb-16 flex flex-col sm:flex-row gap-4 items-start">
          <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold uppercase text-amber-800 tracking-wide">{t('exceptions_title')}</h3>
            <p className="text-xs text-amber-700 font-medium leading-relaxed">
              {t('exceptions_desc')}
            </p>
          </div>
        </div>

        {/* Help Options / Footer actions */}
        <div className="border-t border-gray-200 pt-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <h3 className="text-[14px] font-bold text-gray-900">{t('need_assistance_hdr')}</h3>
              <p className="text-xs text-gray-500">{t('need_assistance_sub')}</p>
            </div>
          </div>

          <div className="flex gap-4 shrink-0 w-full md:w-auto">
            <Link
              to="/faq"
              className="px-6 py-3 border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold uppercase tracking-widest text-center flex-1 md:flex-none transition-colors"
            >
              {t('browse_faqs_btn')}
            </Link>
            <Link
              to="/track-order"
              className="px-6 py-3 bg-black hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-widest text-center flex-1 md:flex-none transition-colors flex items-center justify-center gap-1.5"
            >
              {t('track_order')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}
