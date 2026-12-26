import { Coupon } from '../types/coupon';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateCoupon = (
  coupon: Coupon | null | undefined,
  orderSubtotal: number,
  customerUsageCount: number = 0
): ValidationResult => {
  if (!coupon) {
    return { isValid: false, error: 'Coupon not found' };
  }

  if (coupon.status !== 'Active') {
    return { isValid: false, error: 'Coupon is not active' };
  }

  const now = new Date();
  const startDate = new Date(coupon.startDate);
  if (now < startDate) {
    return { isValid: false, error: 'Coupon is not valid yet' };
  }

  if (coupon.endDate) {
    const endDate = new Date(coupon.endDate);
    if (now > endDate) {
      return { isValid: false, error: 'Coupon has expired' };
    }
  }

  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return { isValid: false, error: 'Coupon usage limit reached' };
  }

  if (coupon.perCustomerLimit && customerUsageCount >= coupon.perCustomerLimit) {
    return { isValid: false, error: 'You have reached the usage limit for this coupon' };
  }

  if (coupon.minimumOrderAmount && orderSubtotal < coupon.minimumOrderAmount) {
    return { isValid: false, error: `Minimum order amount of ৳${coupon.minimumOrderAmount} required` };
  }

  return { isValid: true };
};

export const calculateDiscount = (coupon: Coupon, orderSubtotal: number): number => {
  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = orderSubtotal * (coupon.discountValue / 100);
    if (coupon.maximumDiscountAmount && discount > coupon.maximumDiscountAmount) {
      discount = coupon.maximumDiscountAmount;
    }
  } else {
    discount = coupon.discountValue;
  }
  return Math.min(discount, orderSubtotal); // Cannot discount more than the order subtotal
};

export const calculateCheckoutTotals = (subtotal: number, shippingFee: number, coupon?: Coupon) => {
  const discountAmount = coupon ? calculateDiscount(coupon, subtotal) : 0;
  const grandTotal = subtotal + shippingFee - discountAmount;

  return {
    subtotal,
    discountAmount,
    shippingFee,
    grandTotal: Math.max(0, grandTotal)
  };
};
