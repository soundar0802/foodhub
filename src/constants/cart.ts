import { CartItem, Fulfillment, FoodSize, ToppingOption } from '../types';

const GENERIC_ADD_ONS: ToppingOption[] = [
  { name: 'Extra Sauce', price: 0.5 },
  { name: 'Extra Portion', price: 2.0 },
];

const ADD_ONS_BY_CATEGORY: Record<string, ToppingOption[]> = {
  burgers: [
    { name: 'Extra Cheese', price: 0.75 },
    { name: 'Bacon', price: 1.0 },
    { name: 'Fried Egg', price: 0.75 },
    { name: 'Avocado', price: 1.2 },
    { name: 'Jalapeños', price: 0.5 },
    { name: 'Extra Patty', price: 2.0 },
  ],
  'peri-peri-chicken': [
    { name: 'Extra Peri Peri Sauce', price: 0.4 },
    { name: 'Garlic Bread', price: 1.5 },
    { name: 'Coleslaw', price: 0.8 },
    { name: 'Cheese Sauce', price: 0.6 },
    { name: 'Extra Spicy', price: 0.3 },
  ],
  pasta: [
    { name: 'Extra Parmesan', price: 0.6 },
    { name: 'Garlic Bread', price: 1.5 },
    { name: 'Grilled Chicken', price: 1.8 },
    { name: 'Mushrooms', price: 0.7 },
    { name: 'Extra Sauce', price: 0.5 },
  ],
  soups: [
    { name: 'Bread Roll', price: 0.6 },
    { name: 'Croutons', price: 0.4 },
    { name: 'Extra Cream', price: 0.5 },
    { name: 'Cheese Topping', price: 0.6 },
  ],
  'asian-cuisine': [
    { name: 'Extra Soy Sauce', price: 0.2 },
    { name: 'Spring Roll', price: 1.5 },
    { name: 'Extra Chili', price: 0.3 },
    { name: 'Sesame Seeds', price: 0.3 },
    { name: 'Extra Noodles', price: 1.0 },
  ],
  breakfast: [
    { name: 'Extra Syrup', price: 0.4 },
    { name: 'Bacon', price: 1.0 },
    { name: 'Extra Egg', price: 0.75 },
    { name: 'Hash Browns', price: 1.2 },
    { name: 'Fresh Berries', price: 0.9 },
  ],
  appetizers: [
    { name: 'Extra Dip', price: 0.5 },
    { name: 'Cheese Sauce', price: 0.6 },
    { name: 'Spicy Mayo', price: 0.4 },
    { name: 'Extra Portion', price: 2.0 },
  ],
};

export function getAddOnsForCategory(categoryId: string): ToppingOption[] {
  return ADD_ONS_BY_CATEGORY[categoryId] ?? GENERIC_ADD_ONS;
}

export const TAX_RATE = 0.05;
export const DELIVERY_FEE = 2.5;

export interface CouponCode {
  code: string;
  label: string;
  discountRate: number;
}

export const COUPON_CODES: CouponCode[] = [
  { code: 'SAVE10', label: '10% off your order', discountRate: 0.1 },
  { code: 'FOODHUB10', label: '10% off your order', discountRate: 0.1 },
];

export function getPriceMultiplier(fulfillment: Fulfillment): number {
  return fulfillment === 'pickup' ? 0.95 : 1;
}

export function computeSizePrice(basePrice: number, size: FoodSize): number {
  if (size === 'small') return Math.max(basePrice * 0.8, 0.5);
  if (size === 'large') return basePrice * 1.2;
  return basePrice;
}

export function money(amount: number): string {
  return `£${amount.toFixed(2)}`;
}

export interface CartTotals {
  subtotal: number;
  tax: number;
  delivery: number;
  discount: number;
  grandTotal: number;
}

export interface CartTotalsOptions {
  deliveryFee?: number;
  discountRate?: number;
}

export function computeCartTotals(items: CartItem[], options: CartTotalsOptions = {}): CartTotals {
  const { deliveryFee = DELIVERY_FEE, discountRate = 0 } = options;
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const tax = subtotal * TAX_RATE;
  const delivery = items.length > 0 ? deliveryFee : 0;
  const discount = subtotal * discountRate;
  return { subtotal, tax, delivery, discount, grandTotal: subtotal + tax + delivery - discount };
}
