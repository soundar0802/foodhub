import { ImageSourcePropType } from 'react-native';
import { WeeklyHours } from '../utils/time';

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: ImageSourcePropType;
  rating: number;
  isVeg: boolean;
  calories?: number;
  prepTimeMinutes?: number;
  categoryId: string;
  subcategory?: string;
  tag?: string | null;
}

export type FoodSize = 'small' | 'medium' | 'large';

export type Fulfillment = 'delivery' | 'pickup';

export interface ToppingOption {
  name: string;
  price: number;
}

export interface CartItem {
  uid: string;
  name: string;
  image: ImageSourcePropType;
  size: FoodSize;
  unitPrice: number;
  qty: number;
  toppings: string[];
  instructions: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface MenuSectionData {
  id: string;
  title: string;
  description?: string;
  items: FoodItem[];
}

export interface RestaurantInfo {
  name: string;
  verified: boolean;
  address: string;
  rating: number;
  reviewCount: number;
  hours: WeeklyHours;
  deliveryTime: string;
  pickupTime: string;
  bannerImage: ImageSourcePropType;
  hygieneInspectedOn: string;
  socials: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    youtube?: string;
  };
}
