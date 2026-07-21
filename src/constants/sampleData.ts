import { RestaurantInfo } from '../types';
import { WeeklyHours } from '../utils/time';

const bannerImage = require('../assets/images/banner.png');

const DAILY_HOURS = { open: '2:00 PM', close: '12:00 AM' };

const HOURS: WeeklyHours = {
  sunday: DAILY_HOURS,
  monday: DAILY_HOURS,
  tuesday: DAILY_HOURS,
  wednesday: DAILY_HOURS,
  thursday: DAILY_HOURS,
  friday: DAILY_HOURS,
  saturday: DAILY_HOURS,
};

export const RESTAURANT: RestaurantInfo = {
  name: 'FoodHub',
  verified: true,
  address: '1-3 High Street, Ashford, UK',
  rating: 4.7,
  reviewCount: 1900,
  hours: HOURS,
  deliveryTime: '30-45 mins',
  pickupTime: '15-20 mins',
  bannerImage,
  hygieneInspectedOn: '12 March 2026',
  socials: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    youtube: 'https://youtube.com',
  },
};
