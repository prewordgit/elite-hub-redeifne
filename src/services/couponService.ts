import { Coupon, CouponUsage } from '../types/coupon';
import { MOCK_COUPONS, MOCK_COUPON_USAGES } from '../mock-data/coupons';

let coupons = [...MOCK_COUPONS];
let usages = [...MOCK_COUPON_USAGES];

// Simulated delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const couponService = {
  async getCoupons(): Promise<Coupon[]> {
    await delay(300);
    return [...coupons];
  },

  async getCouponById(id: string): Promise<Coupon | undefined> {
    await delay(200);
    return coupons.find(c => c.id === id);
  },

  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    await delay(200);
    return coupons.find(c => c.code.toUpperCase() === code.toUpperCase());
  },

  async createCoupon(data: Omit<Coupon, 'id' | 'usageCount' | 'createdAt' | 'updatedAt'>): Promise<Coupon> {
    await delay(400);
    const newCoupon: Coupon = {
      ...data,
      id: `c${Date.now()}`,
      usageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    coupons.push(newCoupon);
    return newCoupon;
  },

  async updateCoupon(id: string, data: Partial<Coupon>): Promise<Coupon> {
    await delay(400);
    const index = coupons.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Coupon not found');
    
    coupons[index] = {
      ...coupons[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return coupons[index];
  },

  async deleteCoupon(id: string): Promise<void> {
    await delay(300);
    coupons = coupons.filter(c => c.id !== id);
  },

  async getCouponUsages(couponId: string): Promise<CouponUsage[]> {
    await delay(200);
    return usages.filter(u => u.couponId === couponId);
  },

  async getAllUsages(): Promise<CouponUsage[]> {
    await delay(200);
    return [...usages];
  }
};
