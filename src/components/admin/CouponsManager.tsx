import React, { useState, useMemo } from 'react';
import { useCoupons } from '../../hooks/useCoupons';
import { Coupon, DiscountType, CouponStatus } from '../../types/coupon';
import { Search, Plus, Filter, Edit2, Trash2, Tag, Percent, ArrowLeft, BarChart3, Clock, AlertCircle } from 'lucide-react';

export function CouponsManager() {
  const { coupons, usages, isLoading, createCoupon, updateCoupon, deleteCoupon } = useCoupons();
  const [view, setView] = useState<'list' | 'create' | 'edit' | 'details'>('list');
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-orange"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {view === 'list' && (
        <CouponsList 
          coupons={coupons} 
          usages={usages}
          onCreate={() => setView('create')}
          onEdit={(coupon) => { setSelectedCoupon(coupon); setView('edit'); }}
          onView={(coupon) => { setSelectedCoupon(coupon); setView('details'); }}
          onDelete={deleteCoupon}
        />
      )}
      {view === 'create' && (
        <CouponForm 
          onSave={async (data) => { await createCoupon(data); setView('list'); }}
          onCancel={() => setView('list')}
        />
      )}
      {view === 'edit' && selectedCoupon && (
        <CouponForm 
          initialData={selectedCoupon}
          onSave={async (data) => { await updateCoupon(selectedCoupon.id, data); setView('list'); }}
          onCancel={() => setView('list')}
        />
      )}
      {view === 'details' && selectedCoupon && (
        <CouponDetails 
          coupon={selectedCoupon}
          usages={usages.filter(u => u.couponId === selectedCoupon.id)}
          onBack={() => setView('list')}
        />
      )}
    </div>
  );
}

// --- List Component ---
function CouponsList({ 
  coupons, usages, onCreate, onEdit, onView, onDelete 
}: { 
  coupons: Coupon[], usages: any[], onCreate: () => void, onEdit: (c: Coupon) => void, onView: (c: Coupon) => void, onDelete: (id: string) => void 
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  const filteredCoupons = useMemo(() => {
    return coupons.filter(c => {
      const matchesSearch = c.code.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesType = typeFilter === 'All' || c.discountType === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [coupons, search, statusFilter, typeFilter]);

  // Analytics summary
  const totalDiscountGiven = usages.reduce((sum, u) => sum + u.discountAmount, 0);

  return (
    <div className="space-y-6">
      {/* Top Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-8 border border-gray-200 rounded-[8px] shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Total Coupons</p>
          <p className="text-3xl font-black text-brand-black">{coupons.length}</p>
        </div>
        <div className="bg-white p-8 border border-gray-200 rounded-[8px] shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Active Coupons</p>
          <p className="text-3xl font-black text-green-600">{coupons.filter(c => c.status === 'Active').length}</p>
        </div>
        <div className="bg-white p-8 border border-gray-200 rounded-[8px] shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Total Uses</p>
          <p className="text-3xl font-black text-brand-black">{usages.length}</p>
        </div>
        <div className="bg-brand-black p-8 border border-gray-800 rounded-[8px] shadow-xl flex flex-col justify-between">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4">Total Discount Given</p>
          <p className="text-3xl font-black text-brand-orange tracking-tighter">৳{totalDiscountGiven}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-[8px] shadow-sm">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex flex-wrap gap-4 flex-1">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search coupons..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 pl-11 pr-4 py-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 rounded-[8px]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-bold uppercase text-brand-black outline-none focus:border-brand-orange rounded-[6px]"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Expired">Expired</option>
            </select>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="bg-white border border-gray-200 px-3 py-1.5 text-[11px] font-bold uppercase text-brand-black outline-none focus:border-brand-orange rounded-[6px]"
            >
              <option value="All">All Types</option>
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </div>
          <button
            onClick={onCreate}
            className="bg-brand-black hover:bg-brand-orange text-white px-6 py-3.5 text-[10px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2 cursor-pointer rounded-[8px]"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" /> Add New Coupon
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="py-5 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Code</th>
                <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Type</th>
                <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Discount</th>
                <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Usage</th>
                <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Validity</th>
                <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="py-5 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCoupons.map(coupon => (
                <tr key={coupon.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="py-5 px-6">
                    <span className="font-mono font-black text-brand-black text-[13px]">
                      {coupon.code}
                    </span>
                  </td>
                  <td className="py-5 px-4 capitalize">
                    <div className="flex items-center gap-1.5 text-[12px] font-bold text-gray-600">
                      {coupon.discountType === 'percentage' ? <Percent className="w-3.5 h-3.5" /> : <Tag className="w-3.5 h-3.5" />}
                      {coupon.discountType}
                    </div>
                  </td>
                  <td className="py-5 px-4 font-mono font-bold text-brand-orange text-[14px]">
                    {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `৳${coupon.discountValue}`}
                  </td>
                  <td className="py-5 px-4 text-[12px] font-bold text-gray-500">
                    {coupon.usageCount} <span className="text-gray-300">/</span> {coupon.usageLimit || '∞'}
                  </td>
                  <td className="py-5 px-4 text-[10px] text-gray-500 font-mono">
                    {new Date(coupon.startDate).toLocaleDateString()} - <br/>
                    {coupon.endDate ? new Date(coupon.endDate).toLocaleDateString() : 'No expiry'}
                  </td>
                  <td className="py-5 px-4">
                    <span className={`inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-widest border rounded-[6px] ${
                      coupon.status === 'Active' ? 'border-green-200 text-green-700 bg-green-50' :
                      coupon.status === 'Inactive' ? 'border-gray-200 text-gray-500 bg-gray-50' :
                      'border-red-200 text-red-700 bg-red-50'
                    }`}>
                      {coupon.status}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onView(coupon)} className="p-2 bg-white border border-gray-200 text-brand-black hover:text-brand-orange transition-colors rounded-[6px]" title="View Details">
                        <BarChart3 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => onEdit(coupon)} className="p-2 bg-white border border-gray-200 text-brand-black hover:text-blue-600 transition-colors rounded-[6px]" title="Edit">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => {
                        if (window.confirm('Are you sure you want to delete this coupon?')) {
                          onDelete(coupon.id);
                        }
                      }} className="p-2 bg-white border border-gray-200 text-brand-black hover:text-red-600 transition-colors rounded-[6px]" title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCoupons.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No coupons found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- Form Component ---
function CouponForm({ initialData, onSave, onCancel }: { initialData?: Coupon, onSave: (data: any) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<Partial<Coupon>>(initialData || {
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 0,
    status: 'Active',
    startDate: new Date().toISOString().slice(0, 16),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-[8px] shadow-sm">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-lg font-bold">{initialData ? 'Edit Coupon' : 'Create Coupon'}</h2>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-8">
        
        {/* Basic Info */}
        <section>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Coupon Code</label>
              <input 
                type="text" 
                required 
                value={formData.code} 
                onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all uppercase font-mono rounded-[8px]"
                placeholder="e.g. SUMMER20"
              />
            </div>
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Status</label>
              <select 
                value={formData.status} 
                onChange={e => setFormData({...formData, status: e.target.value as CouponStatus})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-bold text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Description</label>
              <input 
                type="text" 
                value={formData.description || ''} 
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 rounded-[8px]"
                placeholder="Internal description..."
              />
            </div>
          </div>
        </section>

        {/* Discount Configuration */}
        <section>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Discount Setup</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Discount Type</label>
              <div className="flex gap-6 mt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={formData.discountType === 'percentage'} onChange={() => setFormData({...formData, discountType: 'percentage'})} className="accent-brand-orange w-4 h-4" />
                  <span className="text-[12px] font-bold text-gray-700">Percentage (%)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={formData.discountType === 'fixed'} onChange={() => setFormData({...formData, discountType: 'fixed'})} className="accent-brand-orange w-4 h-4" />
                  <span className="text-[12px] font-bold text-gray-700">Fixed Amount (৳)</span>
                </label>
              </div>
            </div>
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Discount Value</label>
              <input 
                type="number" 
                required 
                min="0"
                value={formData.discountValue || ''} 
                onChange={e => setFormData({...formData, discountValue: Number(e.target.value)})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
              />
            </div>
            {formData.discountType === 'percentage' && (
              <div>
                <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Maximum Discount Amount (৳) <span className="text-gray-400 font-normal capitalize normal-case text-[10px]">(Optional)</span></label>
                <input 
                  type="number" 
                  min="0"
                  value={formData.maximumDiscountAmount || ''} 
                  onChange={e => setFormData({...formData, maximumDiscountAmount: e.target.value ? Number(e.target.value) : undefined})}
                  className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 rounded-[8px]"
                  placeholder="e.g. 500"
                />
              </div>
            )}
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Minimum Order Amount (৳) <span className="text-gray-400 font-normal capitalize normal-case text-[10px]">(Optional)</span></label>
              <input 
                type="number" 
                min="0"
                value={formData.minimumOrderAmount || ''} 
                onChange={e => setFormData({...formData, minimumOrderAmount: e.target.value ? Number(e.target.value) : undefined})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
              />
            </div>
          </div>
        </section>

        {/* Usage Limits */}
        <section>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Usage Limits</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Total Usage Limit <span className="text-gray-400 font-normal capitalize normal-case text-[10px]">(Optional)</span></label>
              <input 
                type="number" 
                min="1"
                value={formData.usageLimit || ''} 
                onChange={e => setFormData({...formData, usageLimit: e.target.value ? Number(e.target.value) : undefined})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder:text-gray-400 rounded-[8px]"
                placeholder="Leave blank for unlimited"
              />
            </div>
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Limit Per Customer <span className="text-gray-400 font-normal capitalize normal-case text-[10px]">(Optional)</span></label>
              <input 
                type="number" 
                min="1"
                value={formData.perCustomerLimit || ''} 
                onChange={e => setFormData({...formData, perCustomerLimit: e.target.value ? Number(e.target.value) : undefined})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
              />
            </div>
          </div>
        </section>

        {/* Validity Period */}
        <section>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Validity Period</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">Start Date</label>
              <input 
                type="datetime-local" 
                required
                value={formData.startDate ? new Date(formData.startDate).toISOString().slice(0, 16) : ''} 
                onChange={e => setFormData({...formData, startDate: new Date(e.target.value).toISOString()})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
              />
            </div>
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2.5">End Date <span className="text-gray-400 font-normal capitalize normal-case text-[10px]">(Optional)</span></label>
              <input 
                type="datetime-local" 
                value={formData.endDate ? new Date(formData.endDate).toISOString().slice(0, 16) : ''} 
                onChange={e => setFormData({...formData, endDate: e.target.value ? new Date(e.target.value).toISOString() : undefined})}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 text-[12px] font-medium text-black outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all rounded-[8px]"
              />
            </div>
          </div>
        </section>

        <div className="pt-6 flex justify-end gap-3 border-t border-gray-100 mt-8">
          <button type="button" onClick={onCancel} className="px-6 py-3.5 text-[10px] font-black uppercase tracking-widest text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-[8px] transition-colors">
            Cancel
          </button>
          <button type="submit" className="px-6 py-3.5 text-[10px] font-black uppercase tracking-widest text-white bg-brand-black hover:bg-brand-orange rounded-[8px] transition-colors">
            Save Coupon
          </button>
        </div>
      </form>
    </div>
  );
}

// --- Details Component ---
function CouponDetails({ coupon, usages, onBack }: { coupon: Coupon, usages: any[], onBack: () => void }) {
  const totalRevenue = usages.reduce((sum, u) => sum + u.discountAmount, 0); // Simplified calculation for demo

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-4 border-b border-gray-200 pb-6">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 rounded-[8px] shadow-sm hover:border-brand-orange transition-colors">
          <ArrowLeft className="w-4 h-4 text-gray-600" />
        </button>
        <div>
          <h2 className="text-xl font-black uppercase tracking-widest text-brand-black flex items-center gap-3">
            COUPON: <span className="font-mono text-brand-orange">{coupon.code}</span>
          </h2>
          <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Performance & Details Overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        {/* Info Card */}
        <div className="md:col-span-2 bg-white border border-gray-200 rounded-[8px] p-8 shadow-sm">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Configuration Details</h3>
          <div className="grid grid-cols-2 gap-y-8 gap-x-6">
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Status</p>
              <p className="font-medium mt-1">
                <span className={`inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-widest border rounded-[6px] ${
                  coupon.status === 'Active' ? 'border-green-200 text-green-700 bg-green-50' :
                  coupon.status === 'Inactive' ? 'border-gray-200 text-gray-500 bg-gray-50' :
                  'border-red-200 text-red-700 bg-red-50'
                }`}>{coupon.status}</span>
              </p>
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Discount</p>
              <p className="font-mono font-black text-[16px] text-brand-black mt-1">
                {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `৳${coupon.discountValue} OFF`}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Description</p>
              <p className="font-bold text-[12px] text-gray-700 mt-1">{coupon.description || '-'}</p>
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Minimum Order</p>
              <p className="font-mono font-bold text-[13px] text-brand-black mt-1">{coupon.minimumOrderAmount ? `৳${coupon.minimumOrderAmount}` : 'None'}</p>
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Start Date</p>
              <p className="font-bold text-[12px] text-gray-600 mt-1">{new Date(coupon.startDate).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">End Date</p>
              <p className="font-bold text-[12px] text-gray-600 mt-1">{coupon.endDate ? new Date(coupon.endDate).toLocaleString() : 'Never expires'}</p>
            </div>
          </div>
        </div>

        {/* Stats Card */}
        <div className="bg-brand-black border border-gray-800 rounded-[8px] p-8 text-white shadow-xl">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-6 border-b border-gray-800 pb-2">Performance Metrics</h3>
          <div className="space-y-8">
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2 mb-3"><BarChart3 className="w-3.5 h-3.5" /> Usage Limit</p>
              <div className="w-full bg-gray-800 rounded-full h-1.5 mb-2">
                <div 
                  className="bg-brand-orange h-1.5 rounded-full" 
                  style={{ width: coupon.usageLimit ? `${Math.min((coupon.usageCount / coupon.usageLimit) * 100, 100)}%` : '100%' }}
                ></div>
              </div>
              <p className="text-[11px] font-bold text-gray-300">
                <span className="text-white font-black text-[14px]">{coupon.usageCount}</span> / {coupon.usageLimit || '∞'} used
              </p>
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2 mb-2"><Tag className="w-3.5 h-3.5" /> Total Discounted</p>
              <p className="text-3xl font-black text-brand-orange mt-1 tracking-tighter">৳{totalRevenue}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Usage History Table */}
      <div className="bg-white border border-gray-200 rounded-[8px] shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-brand-black">Usage History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="py-5 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date</th>
                <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Order ID</th>
                <th className="py-5 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Customer ID</th>
                <th className="py-5 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Discount Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {usages.map(usage => (
                <tr key={usage.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-5 px-6 text-[12px] font-bold text-gray-500">{new Date(usage.createdAt).toLocaleString()}</td>
                  <td className="py-5 px-4 font-mono font-black text-brand-black text-[13px]">{usage.orderId}</td>
                  <td className="py-5 px-4 font-mono font-bold text-gray-400 text-[12px]">{usage.customerId}</td>
                  <td className="py-5 px-6 text-right font-mono font-bold text-green-600 text-[14px]">-৳{usage.discountAmount}</td>
                </tr>
              ))}
              {usages.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    No usages recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
