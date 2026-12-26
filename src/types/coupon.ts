export type DiscountType = 'percentage' | 'fixed';
export type CouponStatus = 'Active' | 'Inactive' | 'Expired';

export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minimumOrderAmount?: number;
  maximumDiscountAmount?: number;
  usageLimit?: number;
  usageCount: number;
  perCustomerLimit?: number;
  startDate: string; // ISO date string
  endDate?: string; // ISO date string
  status: CouponStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CouponUsage {
  id: string;
  couponId: string;
  customerId: string;
  orderId: string;
  discountAmount: number;
  createdAt: string;
}
