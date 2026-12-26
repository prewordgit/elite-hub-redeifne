import { useState, useEffect, useCallback } from 'react';
import { Coupon, CouponUsage } from '../types/coupon';
import { couponService } from '../services/couponService';

export const useCoupons = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [usages, setUsages] = useState<CouponUsage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCoupons = useCallback(async () => {
    try {
      setIsLoading(true);
      const [data, usageData] = await Promise.all([
        couponService.getCoupons(),
        couponService.getAllUsages()
      ]);
      setCoupons(data);
      setUsages(usageData);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch coupons');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const createCoupon = async (data: Omit<Coupon, 'id' | 'usageCount' | 'createdAt' | 'updatedAt'>) => {
    const newCoupon = await couponService.createCoupon(data);
    setCoupons(prev => [...prev, newCoupon]);
    return newCoupon;
  };

  const updateCoupon = async (id: string, data: Partial<Coupon>) => {
    const updated = await couponService.updateCoupon(id, data);
    setCoupons(prev => prev.map(c => c.id === id ? updated : c));
    return updated;
  };

  const deleteCoupon = async (id: string) => {
    await couponService.deleteCoupon(id);
    setCoupons(prev => prev.filter(c => c.id !== id));
  };

  const getUsagesByCoupon = (couponId: string) => {
    return usages.filter(u => u.couponId === couponId);
  };

  return {
    coupons,
    usages,
    isLoading,
    error,
    fetchCoupons,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    getUsagesByCoupon
  };
};
