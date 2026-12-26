import { Coupon, CouponUsage } from '../types/coupon';

export const MOCK_COUPONS: Coupon[] = [
  {
    id: 'c1',
    code: 'SUMMER20',
    description: 'Summer sale 20% off',
    discountType: 'percentage',
    discountValue: 20,
    minimumOrderAmount: 1000,
    maximumDiscountAmount: 500,
    usageLimit: 100,
    usageCount: 45,
    perCustomerLimit: 1,
    startDate: '2024-06-01T00:00:00Z',
    endDate: '2024-08-31T23:59:59Z',
    status: 'Active',
    createdAt: '2024-05-15T10:00:00Z',
    updatedAt: '2024-05-15T10:00:00Z',
  },
  {
    id: 'c2',
    code: 'WELCOME500',
    description: 'Welcome discount 500 BDT fixed',
    discountType: 'fixed',
    discountValue: 500,
    minimumOrderAmount: 2000,
    usageLimit: 1000,
    usageCount: 120,
    perCustomerLimit: 1,
    startDate: '2024-01-01T00:00:00Z',
    status: 'Active',
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-01-01T10:00:00Z',
  },
  {
    id: 'c3',
    code: 'FLASH50',
    description: 'Flash sale 50% off',
    discountType: 'percentage',
    discountValue: 50,
    minimumOrderAmount: 0,
    maximumDiscountAmount: 1000,
    usageLimit: 50,
    usageCount: 50,
    perCustomerLimit: 1,
    startDate: '2024-05-01T00:00:00Z',
    endDate: '2024-05-02T23:59:59Z',
    status: 'Expired',
    createdAt: '2024-04-28T10:00:00Z',
    updatedAt: '2024-04-28T10:00:00Z',
  }
];

export const MOCK_COUPON_USAGES: CouponUsage[] = [
  {
    id: 'u1',
    couponId: 'c1',
    customerId: 'cust1',
    orderId: 'ord1',
    discountAmount: 240,
    createdAt: '2024-06-10T14:30:00Z'
  },
  {
    id: 'u2',
    couponId: 'c2',
    customerId: 'cust2',
    orderId: 'ord2',
    discountAmount: 500,
    createdAt: '2024-06-11T09:15:00Z'
  }
];
