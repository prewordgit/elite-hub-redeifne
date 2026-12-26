import { Link } from 'react-router-dom';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Instagram, 
  Twitter, 
  Music, 
  Truck, 
  RefreshCw, 
  ShieldCheck, 
  Headphones 
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../hooks/useSettings';

// Official SSLCommerz logo banner showing all verified payment channels
const SSLCOMMERZ_BANNER_URL = "https://securepay.sslcommerz.com/images/status/100.gif";

export function Footer() {
  const { t } = useLanguage();
  const { settings } = useSettings();

  const storeName = settings?.store_name || "ELITE HUB";
  const storeDescription = settings?.store_description || t('about_desc');
  const contactEmail = settings?.contact_email || "hello@elitehub.com.bd";
  const phoneNumber = settings?.phone_number || "+880-1700-0005888";
  const storeAddress = settings?.store_address || "House 42, Road 5, Dhanmondi, Dhaka 1205";

  return (
    <>
      {/* Brand Value Proposition Bar */}
      <div className="home-trust-strip border-t border-b border-white/5 bg-black py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-orange group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 transform group-hover:scale-105 shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-[13px] font-bold tracking-wider uppercase text-white">Free Shipping</h5>
                <p className="text-[11px] text-gray-400 mt-1 font-medium">On all orders above BDT 2500</p>
              </div>
            </div>
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-orange group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 transform group-hover:scale-105 shrink-0">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-[13px] font-bold tracking-wider uppercase text-white">Easy Exchanges</h5>
                <p className="text-[11px] text-gray-400 mt-1 font-medium">Hassle-free 7-day doorstep exchange</p>
              </div>
            </div>
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-orange group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 transform group-hover:scale-105 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-[13px] font-bold tracking-wider uppercase text-white">Secure Payment</h5>
                <p className="text-[11px] text-gray-400 mt-1 font-medium">100% verified SSL secure payment</p>
              </div>
            </div>
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-orange group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 transform group-hover:scale-105 shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-[13px] font-bold tracking-wider uppercase text-white">24/7 Support</h5>
                <p className="text-[11px] text-gray-400 mt-1 font-medium">Direct helpline {phoneNumber}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="home-site-footer bg-black pt-16 pb-16 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div className="flex flex-col">
              <Link to="/" className="text-xl md:text-2xl font-black tracking-tighter italic flex items-center whitespace-nowrap mb-6 text-white uppercase group">
                <Logo className="w-8 h-8 md:w-9 md:h-9 mr-2 md:mr-3 transition-transform duration-500 group-hover:rotate-12" />
                {storeName}<span className="text-brand-orange">.</span>
              </Link>
              <p className="text-gray-400 text-[13px] max-w-xs font-medium leading-relaxed mb-6">
                {storeDescription}
              </p>
              
              <div className="space-y-3.5 text-gray-400 text-[13px] font-medium mb-6">
                <div className="flex items-start gap-3 group">
                  <MapPin className="w-4 h-4 text-gray-500 shrink-0 mt-0.5 group-hover:text-brand-orange transition-colors" />
                  <span className="whitespace-pre-line leading-snug group-hover:text-gray-300 transition-colors">{storeAddress}</span>
                </div>
                <div className="flex items-center gap-3 group">
                  <Phone className="w-4 h-4 text-gray-500 shrink-0 group-hover:text-brand-orange transition-colors" />
                  <span className="group-hover:text-gray-300 transition-colors">{phoneNumber}</span>
                </div>
                <div className="flex items-center gap-3 group">
                  <Mail className="w-4 h-4 text-gray-500 shrink-0 group-hover:text-brand-orange transition-colors" />
                  <span className="group-hover:text-gray-300 transition-colors">{contactEmail}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-3 mb-6">
                <a 
                  href="https://instagram.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  id="footer-social-instagram"
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-brand-orange hover:border-brand-orange hover:bg-white/10 transition-all duration-300 transform hover:scale-105"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a 
                  href="https://twitter.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  id="footer-social-twitter"
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-brand-orange hover:border-brand-orange hover:bg-white/10 transition-all duration-300 transform hover:scale-105"
                  aria-label="Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a 
                  href="https://tiktok.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  id="footer-social-tiktok"
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-brand-orange hover:border-brand-orange hover:bg-white/10 transition-all duration-300 transform hover:scale-105"
                  aria-label="TikTok"
                >
                  <Music className="w-4 h-4" />
                </a>
              </div>

              {/* FACEBOOK FOLLOW BOX */}
              <div 
                id="facebook-follow-box"
                className="border border-white/10 rounded-xl bg-white/[0.03] p-3 text-white flex items-center justify-between w-full max-w-xs transition-all duration-300 hover:border-white/20 hover:bg-white/[0.05]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#1877f2] flex items-center justify-center text-white shrink-0 shadow-md">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-[14px] text-white tracking-tight leading-none">{storeName}</span>
                      <svg className="w-3.5 h-3.5 text-[#1877f2] fill-current shrink-0" viewBox="0 0 24 24">
                        <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.75 8.6 1.5 6.71 4.7 3.1 5.52l.34 3.69L1 12l2.44 2.79-.34 3.69 3.61.82 1.89 3.2L12 21.25l3.4 1.25 1.89-3.2 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z" />
                      </svg>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium mt-1">
                      <span className="hover:underline cursor-pointer">930K followers</span>
                      <span className="text-gray-600 font-normal">•</span>
                      <span className="hover:underline cursor-pointer">1 following</span>
                    </div>
                  </div>
                </div>
                <a 
                  href="https://facebook.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[#1877f2] hover:text-blue-400 font-extrabold text-[12px] underline tracking-tight shrink-0 px-1 transition-colors"
                >
                  Follow
                </a>
              </div>
            </div>
            
            <div className="lg:pl-6">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-6 text-white border-l-2 border-brand-orange pl-3">{t('footer_shop')}</h4>
              <ul className="space-y-3">
                <li>
                  <Link to="/search?category=New" className="group flex items-center text-gray-400 hover:text-brand-orange text-[13px] font-medium transition-all duration-300 hover:translate-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all mr-2"></span>
                    {t('new_arrivals')}
                  </Link>
                </li>
                <li>
                  <Link to="/search" className="group flex items-center text-gray-400 hover:text-brand-orange text-[13px] font-medium transition-all duration-300 hover:translate-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all mr-2"></span>
                    {t('all_products')}
                  </Link>
                </li>
                <li>
                  <Link to="/search?category=Oversized" className="group flex items-center text-gray-400 hover:text-brand-orange text-[13px] font-medium transition-all duration-300 hover:translate-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all mr-2"></span>
                    Oversized Fits
                  </Link>
                </li>
                <li>
                  <Link to="/search?category=Accessories" className="group flex items-center text-gray-400 hover:text-brand-orange text-[13px] font-medium transition-all duration-300 hover:translate-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all mr-2"></span>
                    Accessories & more
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:pl-6">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-6 text-white border-l-2 border-brand-orange pl-3">{t('footer_support')}</h4>
              <ul className="space-y-3">
                <li>
                  <Link to="/faq" className="group flex items-center text-gray-400 hover:text-brand-orange text-[13px] font-medium transition-all duration-300 hover:translate-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all mr-2"></span>
                    {t('faq')}
                  </Link>
                </li>
                <li>
                  <Link to="/shipping" className="group flex items-center text-gray-400 hover:text-brand-orange text-[13px] font-medium transition-all duration-300 hover:translate-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all mr-2"></span>
                    {t('shipping_returns')}
                  </Link>
                </li>
                <li>
                  <Link to="/track-order" className="group flex items-center text-gray-400 hover:text-brand-orange text-[13px] font-medium transition-all duration-300 hover:translate-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all mr-2"></span>
                    {t('track_order')}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="group flex items-center text-gray-400 hover:text-brand-orange text-[13px] font-medium transition-all duration-300 hover:translate-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all mr-2"></span>
                    {t('contact_us')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-6 text-white border-l-2 border-brand-orange pl-3">{t('footer_newsletter')}</h4>
              <p className="text-gray-400 text-[13px] font-medium leading-relaxed mb-5">
                {t('newsletter_desc')}
              </p>
              <form className="flex flex-col sm:flex-row gap-2.5" onSubmit={(e) => e.preventDefault()}>
                <div className="relative flex-grow">
                  <input 
                    type="email" 
                    placeholder={t('newsletter_placeholder')}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-[12px] text-white focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange placeholder-gray-500 font-medium transition-all"
                  />
                </div>
                <button 
                  type="submit" 
                  className="bg-brand-orange text-white px-5 py-3 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-orange-600 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer shadow-md shadow-brand-orange/10 font-sans"
                >
                  {t('subscribe_btn')}
                </button>
              </form>
              <p className="text-[10px] text-gray-500 mt-3.5 font-medium leading-relaxed">
                By subscribing you agree to receive promotional updates from {storeName}.
              </p>
            </div>
          </div>
          
          <div className="border-t border-white/5 pt-10 flex flex-col lg:flex-row justify-between items-center gap-8">
            <div className="text-center lg:text-left">
              <p className="text-[13px] font-medium text-gray-500">
                &copy; {new Date().getFullYear()} {storeName}. All rights reserved.
              </p>
              <p className="text-[11px] text-gray-600 mt-1.5 font-medium">
                Designed with pride in Dhaka, Bangladesh.
              </p>
            </div>
            
            <div className="w-full lg:w-auto max-w-[650px] overflow-hidden flex items-center justify-center lg:justify-end bg-white/[0.02] border border-white/5 rounded-xl p-3.5 shadow-md hover:border-white/10 transition-all duration-300">
              <img 
                src={SSLCOMMERZ_BANNER_URL} 
                alt="Pay securely with SSLCommerz" 
                className="w-full h-auto object-contain select-none pointer-events-none rounded-lg bg-white p-2.5 md:grayscale hover:grayscale-0 transition-all duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
