import { useState, useEffect } from "react";
import { 
  Package, 
  Heart, 
  User, 
  MapPin, 
  LogOut, 
  Award, 
  Edit3, 
  Plus, 
  Trash2, 
  Check, 
  ChevronRight, 
  Clock, 
  Phone, 
  ShoppingCart, 
  Shield,
  Eye,
  Calendar,
  Sparkles,
  X
} from "lucide-react";
import { MOCK_PRODUCTS } from "../data/mockData";
import { formatPrice } from "../lib/utils";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useCart } from "../context/CartContext";

interface Address {
  id: string;
  label: string;
  name: string;
  address: string;
  area: string;
  city: string;
  postalCode: string;
  phone: string;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
}

export function UserDashboard({ initialTab }: { initialTab?: string }) {
  const location = useLocation();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState(() => {
    if (initialTab) return initialTab;
    if (location.pathname === "/wishlist") return "wishlist";
    return "orders";
  });

  const [notification, setNotification] = useState<{message: string, type: "success" | "error"} | null>(null);

  // Dynamic products list from storage
  const [products] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("elitehub_products_list");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.length > 0) return parsed;
        } catch (e) {}
      }
    }
    return MOCK_PRODUCTS;
  });

  // User Profile State with local storage fallback
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("elitehub_user_profile");
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      phone: "+880 1711-223344",
      birthday: "1995-10-15",
      gender: "Male"
    };
  });

  // Address State with local storage fallback
  const [addresses, setAddresses] = useState<Address[]>(() => {
    const saved = localStorage.getItem("elitehub_user_addresses");
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return [
      {
        id: "addr-1",
        label: "Home",
        name: "John Doe",
        address: "House 24, Road 12, Sector 3",
        area: "Uttara",
        city: "Dhaka",
        postalCode: "1230",
        phone: "+880 1711-223344",
        isDefaultShipping: true,
        isDefaultBilling: true
      },
      {
        id: "addr-2",
        label: "Office",
        name: "John Doe",
        address: "Elite Hub HQ, Level 4, AJ Tower, Sonargaon Road",
        area: "Karwan Bazar",
        city: "Dhaka",
        postalCode: "1215",
        phone: "+880 1711-556677",
        isDefaultShipping: false,
        isDefaultBilling: false
      }
    ];
  });

  // Editor states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<Omit<Address, 'id'>>({
    label: "",
    name: "",
    address: "",
    area: "",
    city: "Dhaka",
    postalCode: "",
    phone: "",
    isDefaultShipping: false,
    isDefaultBilling: false
  });

  // Wishlist list
  const [wishlistIds, setWishlistIds] = useState<string[]>(["2", "3", "4"]);

  // Set active tab based on path
  useEffect(() => {
    if (location.pathname === "/wishlist") {
      setActiveTab("wishlist");
    } else if (location.pathname === "/dashboard") {
      setActiveTab("orders");
    }
  }, [location.pathname]);

  const triggerToast = (message: string, type: "success" | "error" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Handle Profile Update
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("elitehub_user_profile", JSON.stringify(profile));
    setIsEditingProfile(false);
    triggerToast("Profile details updated successfully!");
  };

  // Handle Default Address Switch
  const handleSetDefaultAddress = (id: string, type: 'shipping' | 'billing') => {
    const updated = addresses.map(addr => {
      if (addr.id === id) {
        return type === 'shipping' 
          ? { ...addr, isDefaultShipping: true }
          : { ...addr, isDefaultBilling: true };
      }
      return type === 'shipping'
        ? { ...addr, isDefaultShipping: false }
        : { ...addr, isDefaultBilling: false };
    });
    setAddresses(updated);
    localStorage.setItem("elitehub_user_addresses", JSON.stringify(updated));
    triggerToast(`Default ${type} address updated.`);
  };

  // Handle Delete Address
  const handleDeleteAddress = (id: string) => {
    if (addresses.length <= 1) {
      triggerToast("You must keep at least one saved address.", "error");
      return;
    }
    const updated = addresses.filter(addr => addr.id !== id);
    // Ensure at least one is default if deleted was default
    const deletedWasDefaultShipping = addresses.find(a => a.id === id)?.isDefaultShipping;
    const deletedWasDefaultBilling = addresses.find(a => a.id === id)?.isDefaultBilling;
    
    if (deletedWasDefaultShipping || deletedWasDefaultBilling) {
      updated[0] = {
        ...updated[0],
        isDefaultShipping: deletedWasDefaultShipping ? true : updated[0].isDefaultShipping,
        isDefaultBilling: deletedWasDefaultBilling ? true : updated[0].isDefaultBilling,
      };
    }

    setAddresses(updated);
    localStorage.setItem("elitehub_user_addresses", JSON.stringify(updated));
    triggerToast("Address deleted successfully.");
  };

  // Handle Add/Edit Address Save
  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.label || !addressForm.name || !addressForm.address || !addressForm.phone) {
      triggerToast("Please fill in all required fields.", "error");
      return;
    }

    let updatedList: Address[] = [];
    
    if (editingAddressId) {
      // Edit mode
      updatedList = addresses.map(addr => {
        if (addr.id === editingAddressId) {
          return {
            ...addr,
            ...addressForm
          };
        }
        return addr;
      });
      triggerToast("Address updated successfully!");
    } else {
      // Add mode
      const newAddress: Address = {
        id: `addr-${Date.now()}`,
        ...addressForm
      };
      updatedList = [...addresses, newAddress];
      triggerToast("New address added successfully!");
    }

    // Apply defaults if checked
    if (addressForm.isDefaultShipping) {
      updatedList = updatedList.map(a => a.id === (editingAddressId || updatedList[updatedList.length - 1].id) ? { ...a, isDefaultShipping: true } : { ...a, isDefaultShipping: false });
    }
    if (addressForm.isDefaultBilling) {
      updatedList = updatedList.map(a => a.id === (editingAddressId || updatedList[updatedList.length - 1].id) ? { ...a, isDefaultBilling: true } : { ...a, isDefaultBilling: false });
    }

    setAddresses(updatedList);
    localStorage.setItem("elitehub_user_addresses", JSON.stringify(updatedList));
    
    // Reset form
    setIsAddingAddress(false);
    setEditingAddressId(null);
  };

  const handleEditAddressClick = (addr: Address) => {
    setEditingAddressId(addr.id);
    setAddressForm({
      label: addr.label,
      name: addr.name,
      address: addr.address,
      area: addr.area,
      city: addr.city,
      postalCode: addr.postalCode,
      phone: addr.phone,
      isDefaultShipping: addr.isDefaultShipping,
      isDefaultBilling: addr.isDefaultBilling
    });
    setIsAddingAddress(true);
  };

  const handleAddNewAddressClick = () => {
    setEditingAddressId(null);
    setAddressForm({
      label: "",
      name: "",
      address: "",
      area: "",
      city: "Dhaka",
      postalCode: "",
      phone: "",
      isDefaultShipping: false,
      isDefaultBilling: false
    });
    setIsAddingAddress(true);
  };

  const handleRemoveFromWishlist = (id: string) => {
    setWishlistIds(wishlistIds.filter(item => item !== id));
    triggerToast("Item removed from your wishlist.");
  };

  const handleAddToCartFromWishlist = (product: any) => {
    addToCart(product, "M", product.colors?.[0] || "Default", 1);
    triggerToast(`${product.name} (Size: M) added to cart!`);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-16 flex-grow">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-6 right-6 z-[99] px-5 py-4 shadow-xl border flex items-center gap-3 rounded-xl max-w-sm font-sans ${
              notification.type === "success" 
                ? "bg-white border-green-500/30 text-gray-900" 
                : "bg-white border-red-500/30 text-gray-900"
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              notification.type === "success" ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500"
            }`}>
              {notification.type === "success" ? <Check className="w-4 h-4 stroke-[3]" /> : <X className="w-4 h-4 stroke-[3]" />}
            </div>
            <div className="flex-1">
              <p className="text-[12.5px] font-bold tracking-tight">
                {notification.type === "success" ? "Operation Successful" : "Notification"}
              </p>
              <p className="text-[11.5px] text-gray-500 mt-0.5 font-medium">{notification.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* USER HEADER BANNER HERO */}
      <div className="relative bg-gradient-to-br from-neutral-900 via-neutral-950 to-black rounded-3xl p-6 md:p-8 lg:p-10 text-white mb-10 overflow-hidden shadow-xl border border-white/5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-orange/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div className="relative">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[24px] md:text-[28px] font-black tracking-tighter italic text-brand-orange shadow-inner">
                {profile.firstName[0]}{profile.lastName[0]}
              </div>
              <span className="absolute bottom-0.5 right-0.5 w-6 h-6 bg-brand-orange text-white rounded-full flex items-center justify-center shadow border-2 border-neutral-950">
                <Award className="w-3.5 h-3.5" />
              </span>
            </div>
            
            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight font-sans">
                  {profile.firstName} {profile.lastName}
                </h1>
                <span className="bg-brand-orange/15 border border-brand-orange/30 text-brand-orange text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Elite VIP Tier
                </span>
              </div>
              <p className="text-gray-400 text-[13px] mt-1.5 font-medium font-sans">
                {profile.email} • {profile.phone}
              </p>
              <p className="text-[11px] text-gray-500 mt-2 font-medium tracking-wide uppercase">
                Member since October 2023
              </p>
            </div>
          </div>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white/[0.02] border border-white/5 rounded-2xl p-4 md:p-5 max-w-full lg:max-w-2xl w-full">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Total Orders</span>
              <span className="text-xl md:text-2xl font-black mt-1 text-white">02</span>
              <span className="text-[10px] text-gray-500 mt-1 flex items-center gap-1 font-medium"><Check className="w-3 h-3 text-green-500" /> 1 Completed</span>
            </div>
            <div className="flex flex-col border-l border-white/5 pl-4">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Wishlist Items</span>
              <span className="text-xl md:text-2xl font-black mt-1 text-white">{wishlistIds.length}</span>
              <span className="text-[10px] text-gray-500 mt-1 hover:underline cursor-pointer font-medium" onClick={() => setActiveTab("wishlist")}>View wishlist</span>
            </div>
            <div className="flex flex-col border-l border-white/5 pl-4">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Loyalty Points</span>
              <span className="text-xl md:text-2xl font-black mt-1 text-brand-orange">1,250</span>
              <span className="text-[10px] text-gray-400 mt-1 font-medium">BDT 125 Wallet</span>
            </div>
            <div className="flex flex-col border-l border-white/5 pl-4">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Active Cargo</span>
              <span className="text-xl md:text-2xl font-black mt-1 text-green-400 animate-pulse">1</span>
              <span className="text-[10px] text-gray-500 mt-1 font-medium">In Transit</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-full lg:w-72 flex-shrink-0">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-6">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-5 border-l-2 border-brand-orange pl-3">
              Dashboard Options
            </h3>
            <nav className="space-y-1">
              {[
                {
                  id: "orders",
                  icon: <Package className="w-4 h-4" />,
                  label: "Order History",
                  badge: "02"
                },
                {
                  id: "wishlist",
                  icon: <Heart className="w-4 h-4" />,
                  label: "My Wishlist",
                  badge: wishlistIds.length > 0 ? wishlistIds.length.toString() : undefined
                },
                {
                  id: "profile",
                  icon: <User className="w-4 h-4" />,
                  label: "Profile Details",
                },
                {
                  id: "addresses",
                  icon: <MapPin className="w-4 h-4" />,
                  label: "Saved Addresses",
                  badge: addresses.length.toString()
                },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsEditingProfile(false);
                      setIsAddingAddress(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-[11px] font-extrabold uppercase tracking-[0.18em] transition-all ${
                      isActive
                        ? "bg-black text-white shadow-md shadow-neutral-950/10"
                        : "text-gray-500 hover:bg-gray-50 hover:text-black"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {tab.icon} {tab.label}
                    </span>
                    {tab.badge && (
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                        isActive ? "bg-brand-orange text-white" : "bg-gray-100 text-gray-600"
                      }`}>
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
              
              <button 
                onClick={() => triggerToast("Logged out successfully! Redirecting...")}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-red-500 hover:bg-red-50/70 rounded-xl transition-all mt-4"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </nav>
          </div>

          {/* LOYALTY PROGRESS CARD */}
          <div className="bg-gradient-to-br from-gray-50 to-neutral-100 border border-gray-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-brand-orange/10 flex items-center justify-center text-brand-orange shrink-0">
                <Award className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-[12px] font-black uppercase tracking-wider text-gray-900">Tier Status</h4>
                <p className="text-[10px] text-gray-500 font-semibold uppercase">Gold Membership Club</p>
              </div>
            </div>
            
            <p className="text-[11.5px] text-gray-600 font-medium leading-relaxed mb-4">
              Earn <span className="font-bold text-gray-950">750 more points</span> to upgrade your status to <span className="font-extrabold text-brand-orange">PLATINUM CLUB</span> and unlock free worldwide logistics!
            </p>

            {/* Points Progress bar */}
            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden mb-2">
              <div className="bg-brand-orange h-full rounded-full" style={{ width: "62.5%" }}></div>
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 font-mono">
              <span>1250 PTS</span>
              <span>2000 PTS (PLATINUM)</span>
            </div>
          </div>
        </aside>

        {/* CONTENT AREA */}
        <div className="flex-1 bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm">
          
          {/* TAB 1: ORDER HISTORY */}
          {activeTab === "orders" && (
            <div>
              <div className="flex justify-between items-center pb-5 border-b border-gray-100 mb-8">
                <div>
                  <h2 className="font-black text-xl uppercase tracking-wider text-gray-900">
                    Order History
                  </h2>
                  <p className="text-[11.5px] text-gray-400 font-semibold uppercase mt-1">
                    Manage and track your recent orders
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <Clock className="w-3.5 h-3.5 text-brand-orange" /> Last 6 months
                </div>
              </div>

              <div className="space-y-8">
                {[1, 2].map((order) => {
                  const productIndex = order;
                  const targetProduct = products[productIndex] || MOCK_PRODUCTS[0];
                  const orderNo = `AR-${1500 + order}`;
                  const isTransit = order === 2;

                  return (
                    <div
                      key={order}
                      className="border border-gray-100 rounded-2xl overflow-hidden hover:border-gray-200 hover:shadow-md transition-all duration-300"
                    >
                      {/* Order Info Bar */}
                      <div className="bg-gray-50 px-6 py-5 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4">
                        <div className="flex items-center gap-6">
                          <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-1">
                              Order Reference
                            </p>
                            <p className="text-[13px] font-black text-gray-900 uppercase tracking-wide">
                              #{orderNo}
                            </p>
                          </div>
                          <div className="hidden sm:block">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-1">
                              Date Placed
                            </p>
                            <p className="text-[12.5px] font-bold text-gray-700">
                              Oct {12 + order}, 2023
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-1">
                              Payment Method
                            </p>
                            <p className="text-[12px] font-bold text-gray-700 uppercase">
                              Bkash Mobile
                            </p>
                          </div>
                        </div>

                        <div className="text-right flex flex-col items-end">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-1">
                            Grand Total
                          </p>
                          <p className="font-mono font-bold text-[15px] text-gray-950">
                            {formatPrice(order === 1 ? 2490 : 5690)}
                          </p>
                        </div>
                      </div>

                      {/* Order Status Timeline Tracker */}
                      <div className="px-6 pt-6 pb-4 border-b border-gray-100/60 bg-white">
                        <div className="flex justify-between items-center mb-5">
                          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                            Delivery Status:
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                              isTransit 
                                ? "bg-amber-50 text-amber-600 border border-amber-200/50" 
                                : "bg-green-50 text-green-600 border border-green-200/50"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isTransit ? "bg-amber-500 animate-pulse" : "bg-green-500"}`} />
                              {isTransit ? "In Transit (Dhaka-West)" : "Delivered Doorstep"}
                            </span>
                          </span>
                          <span className="text-[11px] font-mono font-bold text-brand-orange">
                            Est: {isTransit ? "June 29, 2026" : "Oct 15, 2023"}
                          </span>
                        </div>

                        {/* Timeline Graphic */}
                        <div className="relative py-4 max-w-xl mx-auto">
                          <div className="absolute top-[28px] left-3 right-3 h-[3px] bg-gray-100 -z-0">
                            <div 
                              className="h-full bg-brand-orange transition-all duration-500" 
                              style={{ width: isTransit ? "66%" : "100%" }}
                            />
                          </div>
                          
                          <div className="flex justify-between relative z-10">
                            {[
                              { label: "Placed", done: true },
                              { label: "Packed", done: true },
                              { label: "Shipped", done: isTransit || !isTransit },
                              { label: "Out for Delivery", done: !isTransit },
                              { label: "Delivered", done: !isTransit }
                            ].map((step, idx) => (
                              <div key={idx} className="flex flex-col items-center">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 text-[10px] font-bold transition-all ${
                                  step.done 
                                    ? "bg-black border-black text-white" 
                                    : "bg-white border-gray-200 text-gray-400"
                                }`}>
                                  {step.done ? <Check className="w-3 h-3 stroke-[2.5]" /> : idx + 1}
                                </div>
                                <span className={`text-[9px] font-black uppercase tracking-wide mt-2 text-center max-w-[80px] ${
                                  step.done ? "text-gray-900 font-black" : "text-gray-400"
                                }`}>
                                  {step.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Item Details */}
                      <div className="p-6 bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                        <div className="flex gap-4">
                          <div className="w-16 h-20 bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0 rounded-lg">
                            <img
                              src={targetProduct.images[0]}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex flex-col justify-center">
                            <p className="font-bold text-[13px] text-gray-900 uppercase hover:text-brand-orange transition-colors cursor-pointer leading-tight mb-1">
                              {targetProduct.name}
                            </p>
                            <p className="text-[11px] text-gray-400 font-semibold uppercase">
                              Variant: <span className="text-gray-700 font-bold">Oversized / Carbon Black</span>
                            </p>
                            <p className="text-[11px] text-gray-400 font-semibold uppercase mt-0.5">
                              Size: <span className="text-gray-700 font-bold">L</span> • Qty: <span className="text-gray-700 font-bold">1</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col gap-3 w-full sm:w-auto">
                          <Link 
                            to={`/track-order?id=${orderNo}`}
                            className="flex-1 sm:flex-initial text-center px-4 py-2.5 bg-black hover:bg-brand-orange text-white text-[10px] font-bold uppercase tracking-widest rounded-lg transition-colors whitespace-nowrap"
                          >
                            Live Tracking
                          </Link>
                          <Link 
                            to={`/product/${targetProduct.id}`}
                            className="flex-1 sm:flex-initial text-center px-4 py-2.5 bg-white border border-gray-200 hover:border-black text-gray-700 hover:text-black text-[10px] font-bold uppercase tracking-widest rounded-lg transition-colors whitespace-nowrap"
                          >
                            Order Again
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: MY WISHLIST */}
          {activeTab === "wishlist" && (
            <div>
              <div className="flex justify-between items-center pb-5 border-b border-gray-100 mb-8">
                <div>
                  <h2 className="font-black text-xl uppercase tracking-wider text-gray-900">
                    My Wishlist
                  </h2>
                  <p className="text-[11.5px] text-gray-400 font-semibold uppercase mt-1">
                    Your curated premium items
                  </p>
                </div>
                <span className="bg-gray-50 border border-gray-100 px-3.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  {wishlistIds.length} Products Saved
                </span>
              </div>

              {wishlistIds.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 mb-4">
                    <Heart className="w-8 h-8" />
                  </div>
                  <p className="font-black text-[15px] uppercase tracking-wider text-gray-800">Your wishlist is empty</p>
                  <p className="text-[12px] text-gray-400 mt-1 max-w-xs font-semibold uppercase">
                    Browse our newest releases to save your favorite garments here.
                  </p>
                  <Link 
                    to="/search" 
                    className="mt-6 px-6 py-3 bg-black hover:bg-brand-orange text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                  {products
                    .filter((p: any) => wishlistIds.includes(p.id.toString()))
                    .map((product: any) => (
                      <div
                        key={product.id}
                        className="group relative flex flex-col bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-md transition-all duration-300"
                      >
                        {/* Remove button */}
                        <button 
                          onClick={() => handleRemoveFromWishlist(product.id.toString())}
                          className="absolute top-3 right-3 z-20 text-gray-400 hover:text-red-500 bg-white hover:bg-red-50 p-2 rounded-xl shadow-sm hover:scale-105 transition-all"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        
                        {/* Image Showcase */}
                        <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden shrink-0 group">
                          <img
                            src={product.images[0]}
                            alt=""
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 p-3">
                            <Link
                              to={`/product/${product.id}`}
                              className="p-2.5 bg-white hover:bg-brand-orange hover:text-white rounded-xl shadow-md text-gray-900 transition-all transform scale-90 group-hover:scale-100"
                              title="Quick View"
                            >
                              <Eye className="w-4.5 h-4.5" />
                            </Link>
                            <button
                              onClick={() => handleAddToCartFromWishlist(product)}
                              className="p-2.5 bg-white hover:bg-brand-orange hover:text-white rounded-xl shadow-md text-gray-900 transition-all transform scale-90 group-hover:scale-100 delay-75"
                              title="Add to Cart"
                            >
                              <ShoppingCart className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="p-4 flex flex-col flex-grow">
                          <p className="font-bold text-[12px] uppercase text-gray-400 tracking-wider mb-1">
                            {product.category || "Streetwear"}
                          </p>
                          <Link
                            to={`/product/${product.id}`}
                            className="font-black text-[13px] text-gray-900 uppercase hover:text-brand-orange transition-colors line-clamp-1 mb-1.5"
                          >
                            {product.name}
                          </Link>
                          <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
                            <p className="font-mono font-bold text-gray-900 text-[13.5px]">
                              {formatPrice(product.price)}
                            </p>
                            <button
                              onClick={() => handleAddToCartFromWishlist(product)}
                              className="text-[10px] font-black uppercase tracking-wider text-brand-orange hover:text-gray-950 transition-all flex items-center gap-1.5"
                            >
                              + Add Bag
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PROFILE DETAILS (EDITABLE) */}
          {activeTab === "profile" && (
            <div>
              <div className="flex justify-between items-center pb-5 border-b border-gray-100 mb-8">
                <div>
                  <h2 className="font-black text-xl uppercase tracking-wider text-gray-900">
                    Profile Details
                  </h2>
                  <p className="text-[11.5px] text-gray-400 font-semibold uppercase mt-1">
                    Manage your personal account credentials
                  </p>
                </div>
                {!isEditingProfile && (
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="flex items-center gap-2 bg-black hover:bg-brand-orange text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Details
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">First Name *</label>
                      <input
                        type="text"
                        required
                        value={profile.firstName}
                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Last Name *</label>
                      <input
                        type="text"
                        required
                        value={profile.lastName}
                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Gender</label>
                      <select
                        value={profile.gender}
                        onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 transition-all"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Date of Birth</label>
                      <div className="relative">
                        <input
                          type="date"
                          value={profile.birthday}
                          onChange={(e) => setProfile({ ...profile, birthday: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4 border-t border-gray-50">
                    <button
                      type="submit"
                      className="bg-black hover:bg-brand-orange text-white px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="bg-white border border-gray-200 text-gray-600 hover:text-black hover:border-black px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Visual Info Display */}
                  <div className="bg-gray-50/50 rounded-2xl p-6 border border-gray-100">
                    <h3 className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
                      <User className="w-4 h-4 text-brand-orange" /> Personal Info
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">First Name</p>
                        <p className="text-sm font-bold text-gray-900 mt-0.5">{profile.firstName}</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Last Name</p>
                        <p className="text-sm font-bold text-gray-900 mt-0.5">{profile.lastName}</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Gender</p>
                        <p className="text-sm font-bold text-gray-900 mt-0.5">{profile.gender || "Not specified"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50/50 rounded-2xl p-6 border border-gray-100">
                    <h3 className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-brand-orange" /> Contact details
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Email Address</p>
                        <p className="text-sm font-bold text-gray-900 mt-0.5">{profile.email}</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Mobile Number</p>
                        <p className="text-sm font-bold text-gray-900 mt-0.5">{profile.phone}</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Date of Birth</p>
                        <p className="text-sm font-bold text-gray-900 mt-0.5 flex items-center gap-1.5 mt-0.5">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {profile.birthday ? new Date(profile.birthday).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "Not specified"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Loyalty Security Banner */}
                  <div className="md:col-span-2 bg-gradient-to-r from-amber-500/10 to-brand-orange/10 border border-brand-orange/20 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-brand-orange shrink-0 shadow-sm border border-brand-orange/10">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[12.5px] font-black uppercase tracking-wide text-gray-900">Secure Account Credentials</h4>
                      <p className="text-[11px] text-gray-500 mt-1 font-medium leading-normal">
                        Your data is encrypted securely in conformity with SSL privacy benchmarks. Elite Hub will never sell your personal details.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SAVED ADDRESSES */}
          {activeTab === "addresses" && (
            <div>
              <div className="flex justify-between items-center pb-5 border-b border-gray-100 mb-8">
                <div>
                  <h2 className="font-black text-xl uppercase tracking-wider text-gray-900">
                    Saved Addresses
                  </h2>
                  <p className="text-[11.5px] text-gray-400 font-semibold uppercase mt-1">
                    Manage addresses for instant express checkout
                  </p>
                </div>
                {!isAddingAddress && (
                  <button
                    onClick={handleAddNewAddressClick}
                    className="flex items-center gap-1.5 bg-black hover:bg-brand-orange text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Address
                  </button>
                )}
              </div>

              {isAddingAddress ? (
                <form onSubmit={handleSaveAddress} className="space-y-6">
                  <h3 className="text-[12px] font-black uppercase tracking-wider text-gray-800 border-b border-gray-50 pb-2">
                    {editingAddressId ? "Modify Saved Address" : "Register New Delivery Address"}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Address Label * (e.g. Home, Office)</label>
                      <input
                        type="text"
                        required
                        placeholder="Home, Office, Gym, etc."
                        value={addressForm.label}
                        onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Receiver's Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Full name of receiver"
                        value={addressForm.name}
                        onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Street Address *</label>
                    <input
                      type="text"
                      required
                      placeholder="House no., Road no., Apartment, Flat, Level"
                      value={addressForm.address}
                      onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Area / Neighborhood</label>
                      <input
                        type="text"
                        placeholder="e.g. Uttara, Gulshan"
                        value={addressForm.area}
                        onChange={(e) => setAddressForm({ ...addressForm, area: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">City / Division *</label>
                      <select
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 transition-all"
                      >
                        <option value="Dhaka">Dhaka</option>
                        <option value="Chittagong">Chittagong</option>
                        <option value="Sylhet">Sylhet</option>
                        <option value="Rajshahi">Rajshahi</option>
                        <option value="Khulna">Khulna</option>
                        <option value="Barisal">Barisal</option>
                        <option value="Rangpur">Rangpur</option>
                        <option value="Mymensingh">Mymensingh</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Postal Code</label>
                      <input
                        type="text"
                        placeholder="e.g. 1230"
                        value={addressForm.postalCode}
                        onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">Receiver's Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +880 1700-000000"
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange text-gray-800 placeholder-gray-400 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addressForm.isDefaultShipping}
                        onChange={(e) => setAddressForm({ ...addressForm, isDefaultShipping: e.target.checked })}
                        className="w-4.5 h-4.5 rounded border-gray-300 text-brand-orange focus:ring-brand-orange"
                      />
                      <span className="text-[11.5px] text-gray-600 font-bold uppercase tracking-wide">Set as default shipping address</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addressForm.isDefaultBilling}
                        onChange={(e) => setAddressForm({ ...addressForm, isDefaultBilling: e.target.checked })}
                        className="w-4.5 h-4.5 rounded border-gray-300 text-brand-orange focus:ring-brand-orange"
                      />
                      <span className="text-[11.5px] text-gray-600 font-bold uppercase tracking-wide">Set as default billing address</span>
                    </label>
                  </div>

                  <div className="flex gap-4 pt-4 border-t border-gray-50">
                    <button
                      type="submit"
                      className="bg-black hover:bg-brand-orange text-white px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      {editingAddressId ? "Update Address" : "Save Address"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(false)}
                      className="bg-white border border-gray-200 text-gray-600 hover:text-black hover:border-black px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="border border-gray-100 rounded-2xl p-6 relative bg-white hover:border-gray-200 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <span className="bg-gray-900 text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg">
                          {addr.label}
                        </span>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditAddressClick(addr)}
                            className="text-gray-400 hover:text-brand-orange p-1.5 hover:bg-gray-50 rounded-lg transition-all"
                            title="Edit Address"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="text-gray-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-lg transition-all"
                            title="Delete Address"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2.5 mb-6 text-gray-700 font-medium text-[12.5px] leading-relaxed">
                        <p className="font-extrabold text-[13.5px] text-gray-950">{addr.name}</p>
                        <p className="text-gray-500 leading-snug">{addr.address}, {addr.area}</p>
                        <p className="text-gray-500">{addr.city} - {addr.postalCode}</p>
                        <p className="text-gray-400 flex items-center gap-1.5 text-[11.5px] mt-2 font-mono">
                          <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          {addr.phone}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-50">
                        {addr.isDefaultShipping ? (
                          <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-100 text-[9px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full">
                            <Check className="w-3 h-3 stroke-[2.5]" /> Default Shipping
                          </span>
                        ) : (
                          <button
                            onClick={() => handleSetDefaultAddress(addr.id, 'shipping')}
                            className="text-[9px] font-black uppercase tracking-wide text-gray-400 hover:text-brand-orange transition-colors"
                          >
                            Set Shipping Default
                          </button>
                        )}

                        {addr.isDefaultBilling ? (
                          <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-100 text-[9px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full">
                            <Check className="w-3 h-3 stroke-[2.5]" /> Default Billing
                          </span>
                        ) : (
                          <button
                            onClick={() => handleSetDefaultAddress(addr.id, 'billing')}
                            className="text-[9px] font-black uppercase tracking-wide text-gray-400 hover:text-brand-orange transition-colors"
                          >
                            Set Billing Default
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={handleAddNewAddressClick}
                    className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:border-brand-orange hover:bg-gray-50/40 transition-all duration-300 group min-h-[220px]"
                  >
                    <div className="w-12 h-12 rounded-full bg-gray-50 group-hover:bg-brand-orange/10 flex items-center justify-center text-gray-400 group-hover:text-brand-orange transition-all mb-3 shadow-inner">
                      <Plus className="w-5 h-5 stroke-[2.5]" />
                    </div>
                    <span className="text-[12px] font-black uppercase tracking-widest text-gray-700 group-hover:text-gray-950 transition-colors">
                      Add New Address
                    </span>
                    <span className="text-[10px] text-gray-400 mt-1 font-medium leading-normal max-w-[200px]">
                      Add secondary shipping destinations for friends or workplace.
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </main>
  );
}
