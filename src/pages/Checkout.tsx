import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/utils';
import { 
  ArrowLeft, 
  Lock, 
  CheckCircle2, 
  CreditCard, 
  ShoppingBag, 
  Smartphone, 
  Sparkles,
  Mail,
  Phone,
  User,
  Clock
} from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { useLanguage } from '../context/LanguageContext';

export function Checkout() {
  const { items, cartTotal, clearCart } = useCart();
  const { language } = useLanguage();
  const navigate = useNavigate();

  // Form Fields State
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [postalCode, setPostalCode] = useState('');
  
  // Payment Method: 'cod' | 'bkash' | 'nagad' | 'rocket'
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad' | 'rocket'>('cod');
  const [walletNumber, setWalletNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);

  // Order Success State
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [placedOrderDetails, setPlacedOrderDetails] = useState<any>(null);

  if (items.length === 0 && !isOrderPlaced) {
    navigate('/cart');
    return null;
  }

  const shipping = 100; // Flat BDT 100
  const finalTotal = cartTotal + shipping;

  const handleVerifyPayment = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!walletNumber || !transactionId) {
      alert(language === 'bn' ? 'দয়া করে ওয়ালেট নম্বর এবং ট্রানজেকশন আইডি প্রদান করুন।' : 'Please enter your Wallet Number and Transaction ID.');
      return;
    }
    setIsVerifyingPayment(true);
    setTimeout(() => {
      setIsVerifyingPayment(false);
      setPaymentVerified(true);
    }, 1200);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod !== 'cod' && !paymentVerified) {
      alert(language === 'bn' ? 'দয়া করে প্রথমে আপনার পেমেন্ট ট্রানজেকশন ভেরিফাই করুন!' : 'Please verify your payment transaction first!');
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    const seedNum = cleanPhone && cleanPhone.length >= 4 ? cleanPhone.slice(-4) : Math.floor(1000 + Math.random() * 9000);
    const orderId = `EH-${seedNum}`;

    const orderSummary = {
      id: orderId,
      customerEmail: email,
      customerPhone: phone,
      shippingAddress: `${firstName} ${lastName}, ${address}${apartment ? ', ' + apartment : ''}, ${city} - ${postalCode}`,
      items: items.map(item => ({
        name: item.name,
        qty: item.quantity,
        size: item.selectedSize,
        price: item.price
      })),
      total: finalTotal,
      paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod.toUpperCase(),
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      status: 'placed',
      carrier: 'Steadfast Delivery Service',
      trackingNumber: `SF-${Math.floor(100000 + Math.random() * 900000)}`
    };

    // Save order in localStorage so it can be live tracked in TrackOrder.tsx
    try {
      const existingOrders = localStorage.getItem('elite_orders');
      const ordersList = existingOrders ? JSON.parse(existingOrders) : [];
      ordersList.unshift(orderSummary);
      localStorage.setItem('elite_orders', JSON.stringify(ordersList));
      
      // Save phone number to auto-fill search later
      localStorage.setItem('last_checkout_phone', phone);
    } catch (err) {
      console.error("Error saving order to localStorage", err);
    }

    setPlacedOrderDetails(orderSummary);
    setIsOrderPlaced(true);
    clearCart();
  };

  // Localized dictionaries
  const dict = {
    en: {
      contact: 'Contact Information',
      email: 'Email Address',
      phone: 'Phone Number (e.g., 017XXXXXXXX)',
      shipping: 'Shipping Address',
      firstName: 'First Name',
      lastName: 'Last Name',
      address: 'Delivery Address',
      apartment: 'Apartment, suite, etc. (optional)',
      city: 'City / Division',
      postalCode: 'Postal Code',
      payment: 'Payment Options',
      cod: 'Cash on Delivery',
      codDesc: 'Pay with cash upon physical parcel delivery.',
      mobileBanking: 'Mobile Financial Services (MFS)',
      mobileDesc: 'Pay instantly via bKash, Nagad, or Rocket.',
      enterTxn: 'Enter payment details below:',
      walletNo: 'Your Wallet Account Number',
      txnId: 'Transaction ID (TxnID)',
      verifyBtn: 'Verify Transaction ID',
      verifying: 'Verifying with Gateway...',
      verified: '✓ Payment Verified Successfully!',
      orderBtn: 'Confirm & Place Order',
      orderReview: 'Order Review',
      subtotal: 'Subtotal',
      shippingLabel: 'Delivery Charge',
      totalLabel: 'Total Amount',
      includesVat: 'Includes VAT & Taxes',
      secureCheckout: 'Secure checkout',
      backCart: 'Back to Cart',
      successTitle: 'Order Placed Successfully!',
      successDesc: 'Thank you for your purchase. Your order has been placed and is currently being processed.',
      orderId: 'Order ID',
      estDelivery: 'Estimated Delivery',
      paymentStatus: 'Payment Status',
      trackBtn: 'Track Your Live Order',
      continueBtn: 'Continue Shopping',
      codShort: 'COD (Pending)',
      paid: 'Paid (MFS Online)'
    },
    bn: {
      contact: 'যোগাযোগের তথ্য',
      email: 'ইমেইল অ্যাড্রেস',
      phone: 'ফোন নম্বর (যেমন: ০১৭xxxxxxxx)',
      shipping: 'শিপিং ঠিকানা',
      firstName: 'প্রথম নাম',
      lastName: 'শেষ নাম',
      address: 'ডেলিভারি ঠিকানা',
      apartment: 'অ্যাপার্টমেন্ট, স্যুট ইত্যাদি (ঐচ্ছিক)',
      city: 'শহর / বিভাগ',
      postalCode: 'পোস্টাল কোড',
      payment: 'পেমেন্ট পদ্ধতি',
      cod: 'ক্যাশ অন ডেলিভারি (COD)',
      codDesc: 'পার্সেল ডেলিভারি পাওয়ার সময় নগদে মূল্য পরিশোধ করুন।',
      mobileBanking: 'মোবাইল ব্যাংকিং (বিকাশ, নগদ, রকেট)',
      mobileDesc: 'বিকাশ, নগদ বা রকেট দিয়ে তাৎক্ষণিকভাবে পে করুন।',
      enterTxn: 'পেমেন্টের তথ্য নিচে প্রদান করুন:',
      walletNo: 'আপনার ওয়ালেট অ্যাকাউন্ট নম্বর',
      txnId: 'ট্রানজেকশন আইডি (TxnID)',
      verifyBtn: 'ট্রানজেকশন ভেরিফাই করুন',
      verifying: 'গেটওয়ে যাচাই করা হচ্ছে...',
      verified: '✓ পেমেন্ট সফলভাবে ভেরিফাই হয়েছে!',
      orderBtn: 'অর্ডার নিশ্চিত করুন',
      orderReview: 'অর্ডার রিভিউ',
      subtotal: 'সাবটোটাল',
      shippingLabel: 'ডেলিভারি চার্জ',
      totalLabel: 'মোট পরিমাণ',
      includesVat: 'ভ্যাট ও ট্যাক্স অন্তর্ভুক্ত',
      secureCheckout: 'নিরাপদ চেকআউট',
      backCart: 'কার্টে ফিরে যান',
      successTitle: 'অর্ডার সফলভাবে সম্পন্ন হয়েছে!',
      successDesc: 'আপনার কেনাকাটার জন্য ধন্যবাদ। আপনার অর্ডারটি গ্রহণ করা হয়েছে এবং প্রক্রিয়াকরণ চলছে।',
      orderId: 'অর্ডার আইডি',
      estDelivery: 'সম্ভাব্য ডেলিভারি সময়',
      paymentStatus: 'পেমেন্ট স্ট্যাটাস',
      trackBtn: 'আপনার অর্ডার ট্র্যাক করুন',
      continueBtn: 'কেনাকাটা চালিয়ে যান',
      codShort: 'ক্যাশ অন ডেলিভারি',
      paid: 'পরিশোধিত (অনলাইন)'
    }
  };

  const t = language === 'bn' ? dict.bn : dict.en;

  // Render Success Screen
  if (isOrderPlaced && placedOrderDetails) {
    return (
      <main className="min-h-screen bg-gray-50/50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl w-full bg-white border border-gray-100 rounded-[20px] p-8 sm:p-12 shadow-sm text-center space-y-6">
          <div className="mx-auto w-20 h-20 bg-green-50 rounded-full flex items-center justify-center border border-green-100">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              {t.successTitle}
            </h1>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              {t.successDesc}
            </p>
          </div>

          <div className="bg-gray-50 rounded-[16px] p-5 text-left space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">{t.orderId}</span>
              <span className="font-semibold text-gray-900">{placedOrderDetails.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">{t.totalLabel}</span>
              <span className="font-semibold text-gray-900">{formatPrice(placedOrderDetails.total)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate('/track-order')}
              className="flex-1 bg-gray-900 text-white font-semibold text-sm py-3 rounded-lg hover:bg-gray-800 transition"
            >
              {t.trackBtn}
            </button>
            <button
              onClick={() => navigate('/shop')}
              className="flex-1 bg-white border border-gray-200 text-gray-700 font-semibold text-sm py-3 rounded-lg hover:bg-gray-50 transition"
            >
              {t.continueBtn}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50/50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="text-sm font-medium text-gray-500 hover:text-gray-900 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> {t.backCart}
          </button>
          <div className="text-xl font-bold tracking-tight cursor-pointer" onClick={() => navigate('/')}>
            ELITE HUB
          </div>
          <div className="text-xs font-semibold text-gray-400 flex items-center gap-1.5">
            <Lock className="w-3 h-3" /> {t.secureCheckout}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Checkout Form - 2/3 */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleCheckoutSubmit} className="space-y-6">
            {/* Contact Card */}
            <section className="bg-white p-6 rounded-[20px] border border-gray-100 shadow-sm">
              <h2 className="text-sm font-bold uppercase text-gray-900 mb-5 tracking-wide">{t.contact}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-gray-500">{t.email}</label>
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#F4941C] focus:ring-1 focus:ring-[#F4941C] transition" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-gray-500">{t.phone}</label>
                  <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#F4941C] focus:ring-1 focus:ring-[#F4941C] transition" />
                </div>
              </div>
            </section>

            {/* Address Card */}
            <section className="bg-white p-6 rounded-[20px] border border-gray-100 shadow-sm">
              <h2 className="text-sm font-bold uppercase text-gray-900 mb-5 tracking-wide">{t.shipping}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-gray-500">{t.firstName}</label>
                  <input required type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#F4941C] focus:ring-1 focus:ring-[#F4941C] transition" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-gray-500">{t.lastName}</label>
                  <input required type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#F4941C] focus:ring-1 focus:ring-[#F4941C] transition" />
                </div>
              </div>
              <div className="space-y-1.5 mt-4">
                <label className="text-xs font-bold uppercase text-gray-500">{t.address}</label>
                <input required type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#F4941C] focus:ring-1 focus:ring-[#F4941C] transition" />
              </div>
            </section>

            {/* Payment Method */}
            <section className="bg-white p-6 rounded-[20px] border border-gray-100 shadow-sm">
              <h2 className="text-sm font-bold uppercase text-gray-900 mb-5 tracking-wide">{t.payment}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'cod' ? 'border-[#F4941C] bg-[#F4941C]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="hidden" />
                  <span className="text-sm font-semibold text-gray-900">{t.cod}</span>
                </label>
                <label className={`p-4 border rounded-xl cursor-pointer transition ${paymentMethod !== 'cod' ? 'border-[#F4941C] bg-[#F4941C]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="payment" checked={paymentMethod !== 'cod'} onChange={() => setPaymentMethod('bkash')} className="hidden" />
                  <span className="text-sm font-semibold text-gray-900">{t.mobileBanking}</span>
                </label>
              </div>
            </section>

            <button type="submit" className="w-full bg-[#F4941C] text-white font-bold text-sm py-4 rounded-xl hover:bg-[#e08615] transition shadow-md">
              {t.orderBtn}
            </button>
          </form>
        </div>

        {/* Order Summary - 1/3 */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-[20px] border border-gray-100 shadow-sm sticky top-6">
            <h3 className="text-sm font-bold uppercase text-gray-900 mb-5">{t.orderReview}</h3>
            <div className="space-y-4 mb-6">
              {items.map(item => (
                <div key={item.cartId} className="flex gap-4">
                  <img src={item.images?.[0] || item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover border border-gray-100" />
                  <div className="flex-1 text-sm">
                    <p className="font-semibold text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.quantity} x {formatPrice(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">{t.subtotal}</span><span className="font-semibold">{formatPrice(cartTotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">{t.shippingLabel}</span><span className="font-semibold">{formatPrice(shipping)}</span></div>
              <div className="flex justify-between pt-2 text-lg font-bold"><span className="text-gray-900">{t.totalLabel}</span><span className="text-[#F4941C]">{formatPrice(finalTotal)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
