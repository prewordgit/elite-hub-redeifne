import React, { useState } from 'react';
import { Mail, MapPin, Send, Headset, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../hooks/useSettings';
import { motion } from 'motion/react';

export function Contact() {
  const { language } = useLanguage();
  const { settings } = useSettings();
  const [formData, setFormData] = useState({
    name: '',
    emailOrPhone: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({ name: '', emailOrPhone: '', subject: '', message: '' });
    }, 1500);
  };

  const storeName = settings?.store_name || "Elite Hub";
  const contactEmail = settings?.contact_email || "support@elitehub.com.bd";
  const phoneNumber = settings?.phone_number || "+16283998030";
  const storeAddress = settings?.store_address || "House 42, Road 5, Dhanmondi, Dhaka 1205";

  return (
    <main className="bg-[#fafafa] text-black min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-brand-orange text-xs font-bold tracking-[0.25em] uppercase">
            {language === 'bn' ? 'আমাদের সাথে যোগাযোগ করুন' : 'Customer Support Desk'}
          </span>
          <h1 className="text-4xl font-black uppercase tracking-tight mt-2 text-black">
            {language === 'bn' ? 'সাহায্য প্রয়োজন?' : 'GET IN TOUCH'}
          </h1>
          <p className="text-gray-500 text-[14px] font-medium max-w-lg mx-auto mt-3 leading-relaxed">
            {language === 'bn' 
              ? 'আমাদের গ্রাহক সেবা টিম আপনাকে সাহায্য করার জন্য সবসময় প্রস্তুত। নিচে দেওয়া যেকোনো উপায়ে যোগাযোগ করুন।' 
              : 'Our client advisors are here to help. Reach out via the secure channels below or drop us a message directly.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Side: Contact Information Cards */}
          <div className="md:col-span-5 space-y-6">
            
            {/* Custom Hotline Card - Styled EXACTLY like the user's reference image */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 rounded-full blur-2xl pointer-events-none group-hover:bg-brand-orange/5 transition-colors duration-500" />
              
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                {language === 'bn' ? 'সাপোর্ট হটলাইন' : 'SUPPORT HOTLINE'}
              </p>
              
              {/* Contact box matching the reference image layout precisely */}
              <div className="flex items-center gap-4 bg-[#f8f9fa] border border-gray-100 p-4 rounded-[16px] w-full">
                {/* Icon block with rounded light box */}
                <div className="w-12 h-12 bg-white rounded-[14px] border border-gray-100 flex items-center justify-center shrink-0 shadow-sm">
                  <Headset className="w-6 h-6 text-[#1e293b]" strokeWidth={1.8} />
                </div>
                {/* Text Details */}
                <div className="flex flex-col">
                  <span className="text-[12px] md:text-[13px] text-gray-500 font-semibold tracking-wide leading-none mb-1">
                    8:30 AM – 10:30 PM
                  </span>
                  <a href={`tel:${phoneNumber.replace(/[^0-9+]/g, '')}`} className="text-[#0a2540] text-base md:text-lg font-black tracking-tight hover:text-brand-orange transition-colors leading-none">
                    {phoneNumber}
                  </a>
                </div>
              </div>

              <p className="text-[11px] text-gray-400 mt-4 leading-relaxed font-medium">
                {language === 'bn' 
                  ? '*সাপ্তাহিক ছুটির দিন সহ প্রতিদিন খোলা থাকে।' 
                  : '*Available every day including weekends.'}
              </p>
            </div>

            {/* Email Support Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                {language === 'bn' ? 'ইমেল করুন' : 'EMAIL SUPPORT'}
              </p>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center text-gray-500 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[13px] font-bold text-gray-900">
                    {language === 'bn' ? 'অফিসিয়াল ইমেল' : 'Official Email'}
                  </h4>
                  <a href={`mailto:${contactEmail}`} className="text-[14px] text-gray-600 font-medium hover:text-brand-orange transition-colors block mt-0.5">
                    {contactEmail}
                  </a>
                  <p className="text-[11px] text-gray-400 mt-1 font-medium">
                    {language === 'bn' ? '২৪ ঘণ্টার মধ্যে উত্তর দেওয়া হয়।' : 'We usually respond within 24 business hours.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Corporate Location Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                {language === 'bn' ? 'প্রধান কার্যালয়' : 'HEADQUARTERS'}
              </p>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center text-gray-500 shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[13px] font-bold text-gray-900">
                    {storeName} Flagship Office
                  </h4>
                  <p className="text-[13px] text-gray-600 font-medium mt-1 leading-relaxed whitespace-pre-line">
                    {storeAddress}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1 font-medium">
                    {language === 'bn' ? 'সাপ্তাহিক বন্ধ: শুক্রবার' : 'Weekly holiday: Friday'}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Side: Message Submission Form */}
          <div className="md:col-span-7 bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm relative">
            <h3 className="text-lg font-black tracking-tight uppercase text-black mb-6">
              {language === 'bn' ? 'আমাদের বার্তা পাঠান' : 'SEND US A MESSAGE'}
            </h3>

            {isSubmitted ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 px-4"
              >
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-gray-900 mb-2">
                  {language === 'bn' ? 'বার্তা সফলভাবে পাঠানো হয়েছে!' : 'Message Sent Successfully!'}
                </h4>
                <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
                  {language === 'bn' 
                    ? 'আপনার মূল্যবান বার্তার জন্য ধন্যবাদ। আমাদের প্রতিনিধি খুব শীঘ্রই আপনার সাথে যোগাযোগ করবেন।' 
                    : 'Thank you for reaching out to Elite Hub. One of our support advisors will get back to you shortly.'}
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="bg-black text-white px-6 py-2.5 rounded text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition-all"
                >
                  {language === 'bn' ? 'নতুন বার্তা পাঠান' : 'Send Another Message'}
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                      {language === 'bn' ? 'আপনার নাম' : 'Your Name'}
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={language === 'bn' ? 'যেমন: শাকিব আহমেদ' : 'e.g. Shakib Ahmed'}
                      className="w-full bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-orange text-gray-800 placeholder-gray-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                      {language === 'bn' ? 'ইমেল বা ফোন নম্বর' : 'Email or Phone'}
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.emailOrPhone}
                      onChange={(e) => setFormData({ ...formData, emailOrPhone: e.target.value })}
                      placeholder={language === 'bn' ? 'যেমন: support@elitehub.com.bd' : 'e.g. support@elitehub.com.bd'}
                      className="w-full bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-orange text-gray-800 placeholder-gray-400"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    {language === 'bn' ? 'বিষয়' : 'Subject'}
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder={language === 'bn' ? 'যেমন: অর্ডার পরিবর্তন' : 'e.g. Order Modification Request'}
                    className="w-full bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-orange text-gray-800 placeholder-gray-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    {language === 'bn' ? 'আপনার বার্তা' : 'Your Message'}
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={language === 'bn' ? 'এখানে বিস্তারিত লিখুন...' : 'Describe your query or request in detail...'}
                    className="w-full bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-orange text-gray-800 placeholder-gray-400 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-black text-white hover:bg-brand-orange transition-colors py-3 px-6 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>{language === 'bn' ? 'পাঠানো হচ্ছে...' : 'SENDING MESSAGE...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'বার্তা পাঠান' : 'SEND MESSAGE'}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </main>
  );
}
