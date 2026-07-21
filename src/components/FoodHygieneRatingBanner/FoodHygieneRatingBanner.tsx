import React from 'react';
import { View, Text, Image } from 'react-native';

const bannerImage = require('../../assets/images/food-hygiene-rating.png');
const BANNER_ASPECT_RATIO = 620 / 309;

export interface FoodHygieneRatingBannerProps {
  inspectedOn?: string;
}

const FoodHygieneRatingBanner: React.FC<FoodHygieneRatingBannerProps> = ({ inspectedOn }) => (
  <View>
    <Image source={bannerImage} className="w-full rounded-md" style={{ aspectRatio: BANNER_ASPECT_RATIO }} resizeMode="contain" />
    {inspectedOn ? (
      <Text className="mt-1.5 text-center text-xs text-text-secondary">Last inspected {inspectedOn}</Text>
    ) : null}
  </View>
);

export default FoodHygieneRatingBanner;
