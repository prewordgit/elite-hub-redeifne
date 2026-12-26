import React, { useState, useEffect, useRef } from 'react';
import { useSettings } from '../../hooks/useSettings';
import { SettingsMap } from '../../types/settings';
import { Save, AlertCircle, CheckCircle2, Image as ImageIcon, Store, Truck, CreditCard, Bell, User, Building, X } from 'lucide-react';

type Tab = 'store' | 'business' | 'shipping' | 'payment' | 'notifications' | 'admin';

export function SettingsManager() {
  const { settings, isLoading, isSaving, saveSettings, uploadImage } = useSettings();
  const [activeTab, setActiveTab] = useState<Tab>('store');
  const [formData, setFormData] = useState<SettingsMap | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (settings && !formData) {
      setFormData(settings);
    }
  }, [settings, formData]);

  const handleInputChange = (key: string, value: any) => {
    if (!formData) return;
    setFormData({ ...formData, [key]: value });
    setHasUnsavedChanges(true);
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    if (!formData) return;
    const success = await saveSettings(formData);
    if (success) {
      setHasUnsavedChanges(false);
      showToast('Settings saved successfully', 'success');
    } else {
      showToast('Failed to save settings', 'error');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const url = await uploadImage(file);
      handleInputChange(key, url);
    } catch (err) {
      showToast('Image upload failed', 'error');
    }
  };

  if (isLoading || !formData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-orange"></div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'store', label: 'Store', icon: <Store className="w-4 h-4" /> },
    { id: 'business', label: 'Business', icon: <Building className="w-4 h-4" /> },
    { id: 'shipping', label: 'Shipping', icon: <Truck className="w-4 h-4" /> },
    { id: 'payment', label: 'Payment', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'admin', label: 'Admin Account', icon: <User className="w-4 h-4" /> },
  ];

  return (
    <div className="relative pb-24">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-black uppercase tracking-widest text-brand-black">Settings</h1>
        <p className="text-[12px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Manage your store configurations</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Navigation Tabs */}
        <div className="lg:w-64 shrink-0">
          <nav className="flex flex-col gap-2 sticky top-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 text-[11px] font-black uppercase tracking-widest rounded-[8px] transition-all ${
                  activeTab === tab.id
                    ? 'bg-brand-black text-white'
                    : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-brand-black shadow-sm'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 max-w-4xl">
          <div className="bg-white border border-gray-200 rounded-[8px] p-8 shadow-sm">
            {activeTab === 'store' && (
              <StoreSettings formData={formData} onChange={handleInputChange} onImageUpload={handleImageUpload} />
            )}
            {activeTab === 'business' && (
              <BusinessSettings formData={formData} onChange={handleInputChange} />
            )}
            {activeTab === 'shipping' && (
              <ShippingSettings formData={formData} onChange={handleInputChange} />
            )}
            {activeTab === 'payment' && (
              <PaymentSettings formData={formData} onChange={handleInputChange} />
            )}
            {activeTab === 'notifications' && (
              <NotificationSettings formData={formData} onChange={handleInputChange} />
            )}
            {activeTab === 'admin' && (
              <AdminSettings formData={formData} onChange={handleInputChange} onImageUpload={handleImageUpload} />
            )}
          </div>
        </div>
      </div>

      {/* Sticky Save Bar */}
      <div className={`fixed bottom-0 left-0 right-0 lg:left-64 bg-white border-t border-gray-200 p-4 px-8 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] flex justify-between items-center z-40 transition-transform duration-300 ${hasUnsavedChanges ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="flex items-center gap-3 text-amber-600">
          <AlertCircle className="w-5 h-5" />
          <span className="text-[11px] font-bold uppercase tracking-widest">Unsaved Changes</span>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => {
              setFormData(settings);
              setHasUnsavedChanges(false);
            }}
            className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-[8px] transition-colors"
          >
            Discard
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white bg-brand-black hover:bg-brand-orange rounded-[8px] transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-24 right-8 z-50 animate-in slide-in-from-bottom-5">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-[8px] shadow-lg border ${
            toast.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="text-[11px] font-black uppercase tracking-widest">{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100"><X className="w-4 h-4"/></button>
          </div>
        </div>
      )}
    </div>
  );
}

// Sub-components for tabs

function StoreSettings({ formData, onChange, onImageUpload }: any) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4">Store Identity</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Name */}
        <div className="md:col-span-2">
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Store Name</label>
          <input 
            type="text" 
            value={formData.store_name || ''} 
            onChange={e => onChange('store_name', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
          />
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Store Description</label>
          <textarea 
            value={formData.store_description || ''} 
            onChange={e => onChange('store_description', e.target.value)}
            rows={3}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px] resize-none"
            placeholder="Short description for footer..."
          />
        </div>

        {/* Logos */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Store Logo</label>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 border-2 border-dashed border-gray-200 rounded-[8px] bg-gray-50 flex items-center justify-center overflow-hidden">
              {formData.store_logo ? (
                <img src={formData.store_logo} alt="Logo" className="w-full h-full object-contain p-2" />
              ) : (
                <ImageIcon className="w-8 h-8 text-gray-300" />
              )}
            </div>
            <div>
              <input type="file" id="logo-upload" className="hidden" accept="image/*" onChange={e => onImageUpload(e, 'store_logo')} />
              <label htmlFor="logo-upload" className="px-4 py-2 bg-white border border-gray-200 text-brand-black hover:border-brand-orange text-[10px] font-black uppercase tracking-widest rounded-[6px] cursor-pointer transition-colors inline-block">
                Upload New
              </label>
              <p className="text-[10px] text-gray-400 mt-2">Recommended: 400x100px PNG</p>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Favicon</label>
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 border-2 border-dashed border-gray-200 rounded-[8px] bg-gray-50 flex items-center justify-center overflow-hidden">
              {formData.store_favicon ? (
                <img src={formData.store_favicon} alt="Favicon" className="w-full h-full object-contain p-2" />
              ) : (
                <ImageIcon className="w-6 h-6 text-gray-300" />
              )}
            </div>
            <div>
              <input type="file" id="favicon-upload" className="hidden" accept="image/*" onChange={e => onImageUpload(e, 'store_favicon')} />
              <label htmlFor="favicon-upload" className="px-4 py-2 bg-white border border-gray-200 text-brand-black hover:border-brand-orange text-[10px] font-black uppercase tracking-widest rounded-[6px] cursor-pointer transition-colors inline-block">
                Upload New
              </label>
              <p className="text-[10px] text-gray-400 mt-2">Recommended: 32x32px ICO/PNG</p>
            </div>
          </div>
        </div>
      </div>

      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4 pt-8">Contact Information</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="md:col-span-2">
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Contact Email</label>
          <input 
            type="email" 
            value={formData.contact_email || ''} 
            onChange={e => onChange('contact_email', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Phone Number</label>
          <input 
            type="tel" 
            value={formData.phone_number || ''} 
            onChange={e => onChange('phone_number', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Store Address</label>
          <textarea 
            value={formData.store_address || ''} 
            onChange={e => onChange('store_address', e.target.value)}
            rows={3}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px] resize-none"
          />
        </div>
      </div>
    </div>
  );
}

function BusinessSettings({ formData, onChange }: any) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4">Business Details</h2>
      <div className="grid grid-cols-1 gap-8">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Tax Registration Number (BIN/TIN)</label>
          <input 
            type="text" 
            value={formData.tax_number || ''} 
            onChange={e => onChange('tax_number', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Trade License Number</label>
          <input 
            type="text" 
            value={formData.trade_license || ''} 
            onChange={e => onChange('trade_license', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
          />
        </div>
      </div>
    </div>
  );
}

function ShippingSettings({ formData, onChange }: any) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4">Shipping Fees</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Inside Dhaka Fee (৳)</label>
          <input 
            type="number" 
            value={formData.shipping_inside_dhaka ?? ''} 
            onChange={e => onChange('shipping_inside_dhaka', Number(e.target.value))}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Outside Dhaka Fee (৳)</label>
          <input 
            type="number" 
            value={formData.shipping_outside_dhaka ?? ''} 
            onChange={e => onChange('shipping_outside_dhaka', Number(e.target.value))}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
          />
        </div>
      </div>

      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4 pt-4">Free Shipping</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-[8px]">
          <div>
            <h4 className="text-[11px] font-black uppercase tracking-widest text-brand-black">Enable Free Shipping</h4>
            <p className="text-[10px] font-medium text-gray-500 mt-1">Apply free shipping on large orders</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={formData.free_shipping_enabled || false} onChange={e => onChange('free_shipping_enabled', e.target.checked)} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-orange"></div>
          </label>
        </div>
        
        {formData.free_shipping_enabled && (
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Free Shipping Threshold (৳)</label>
            <input 
              type="number" 
              value={formData.free_shipping_threshold ?? ''} 
              onChange={e => onChange('free_shipping_threshold', Number(e.target.value))}
              className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
              placeholder="e.g. 1500"
            />
          </div>
        )}
      </div>

      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4 pt-4">Cash on Delivery (Shipping)</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="md:col-span-2">
           <p className="text-[11px] font-bold text-gray-500 mb-4">Note: Enable/Disable COD from the Payment tab.</p>
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">COD Extra Charge (৳)</label>
          <input 
            type="number" 
            value={formData.cod_extra_charge ?? ''} 
            onChange={e => onChange('cod_extra_charge', Number(e.target.value))}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
            placeholder="e.g. 10 (Optional fee for COD)"
          />
        </div>
      </div>

      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4 pt-4">Delivery Estimate</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Inside Dhaka Time</label>
          <input 
            type="text" 
            value={formData.delivery_inside || ''} 
            onChange={e => onChange('delivery_inside', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
            placeholder="e.g. 1-2 Business Days"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Outside Dhaka Time</label>
          <input 
            type="text" 
            value={formData.delivery_outside || ''} 
            onChange={e => onChange('delivery_outside', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
            placeholder="e.g. 3-5 Business Days"
          />
        </div>
      </div>
    </div>
  );
}

function PaymentSettings({ formData, onChange }: any) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4">Payment Methods</h2>
      
      <div className="grid grid-cols-1 gap-6">
        {/* COD Toggle */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-white border border-gray-200 rounded-[8px] shadow-sm">
          <div>
            <h4 className="text-[13px] font-black uppercase tracking-widest text-brand-black">Cash on Delivery (COD)</h4>
            <p className="text-[11px] font-medium text-gray-500 mt-1">Allow customers to pay upon receiving the order</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer mt-4 sm:mt-0">
            <input type="checkbox" className="sr-only peer" checked={formData.cod_enabled || false} onChange={e => onChange('cod_enabled', e.target.checked)} />
            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-brand-orange"></div>
          </label>
        </div>

        {/* SSLCommerz Status */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-white border border-gray-200 rounded-[8px] shadow-sm">
          <div>
            <h4 className="text-[13px] font-black uppercase tracking-widest text-brand-black">SSLCommerz (Online Payment)</h4>
            <p className="text-[11px] font-medium text-gray-500 mt-1">Configured via environment variables on the backend</p>
          </div>
          <div className="mt-4 sm:mt-0 px-4 py-2 bg-green-50 border border-green-200 text-green-700 rounded-[6px] text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Connected
          </div>
        </div>
      </div>
    </div>
  );
}

function NotificationSettings({ formData, onChange }: any) {
  const toggles = [
    { key: 'notification_order_emails', label: 'Order Emails', desc: 'Send emails to customers for order updates' },
    { key: 'notification_customer_emails', label: 'Customer Welcome Emails', desc: 'Send welcome emails to new customers' },
    { key: 'notification_admin_emails', label: 'Admin Alert Emails', desc: 'Receive emails for new orders and low stock' },
    { key: 'notification_sms', label: 'SMS Notifications', desc: 'Send SMS updates for deliveries' },
    { key: 'notification_whatsapp', label: 'WhatsApp Notifications', desc: 'Send order invoices via WhatsApp' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4">Communication Preferences</h2>
      
      <div className="grid grid-cols-1 gap-4">
        {toggles.map((toggle) => (
          <div key={toggle.key} className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-[8px]">
            <div>
              <h4 className="text-[11px] font-black uppercase tracking-widest text-brand-black">{toggle.label}</h4>
              <p className="text-[10px] font-medium text-gray-500 mt-1">{toggle.desc}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={formData[toggle.key] || false} onChange={e => onChange(toggle.key, e.target.checked)} />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-orange"></div>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminSettings({ formData, onChange, onImageUpload }: any) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4">Admin Profile</h2>
      
      <div className="grid grid-cols-1 gap-8">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Profile Avatar</label>
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 border border-gray-200 rounded-full bg-gray-50 flex items-center justify-center overflow-hidden shadow-sm">
              {formData.admin_avatar ? (
                <img src={formData.admin_avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-gray-300" />
              )}
            </div>
            <div>
              <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={e => onImageUpload(e, 'admin_avatar')} />
              <label htmlFor="avatar-upload" className="px-4 py-2 bg-white border border-gray-200 text-brand-black hover:border-brand-orange text-[10px] font-black uppercase tracking-widest rounded-[6px] cursor-pointer transition-colors inline-block">
                Upload New
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Full Name</label>
            <input 
              type="text" 
              value={formData.admin_name || ''} 
              onChange={e => onChange('admin_name', e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Email Address</label>
            <input 
              type="email" 
              value={formData.admin_email || ''} 
              onChange={e => onChange('admin_email', e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
            />
          </div>
        </div>
      </div>

      <h2 className="text-[14px] font-black uppercase tracking-widest text-brand-black border-b border-gray-100 pb-4 pt-4">Security</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">New Password</label>
          <input 
            type="password" 
            placeholder="Leave blank to keep current"
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px] placeholder:text-gray-400 placeholder:font-medium"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Confirm Password</label>
          <input 
            type="password" 
            placeholder="Confirm new password"
            className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[13px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px] placeholder:text-gray-400 placeholder:font-medium"
          />
        </div>
      </div>
    </div>
  );
}
