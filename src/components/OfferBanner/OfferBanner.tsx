import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Icon from '../Icon';
import { COLORS } from '../../constants/colors';

export interface OfferBannerProps {
  title: string;
  offersCount: number;
  onPress: () => void;
}

const OfferBanner: React.FC<OfferBannerProps> = ({ title, offersCount, onPress }) => (
  <TouchableOpacity
    className="mb-2 mt-3 w-full max-w-[1000px] self-center flex-row items-center justify-between rounded-md border border-border bg-card px-4 py-3"
    style={{ marginHorizontal: 40 }}
    activeOpacity={0.8}
    onPress={onPress}
  >
    <View className="flex-1 flex-row items-center gap-3">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-primary">
        <Icon name="pricetag" color={COLORS.white} size={18} />
      </View>
      <View>
        <Text className="text-sm font-bold text-text-primary">{title}</Text>
        <View className="mt-0.5 flex-row items-center gap-0.5">
          <Text className="text-xs font-semibold text-primary">Click here</Text>
          <Icon name="chevron-forward" color={COLORS.primary} size={12} />
        </View>
      </View>
    </View>
    <View className="flex-row items-center gap-1">
      <Text className="text-xs font-semibold text-text-secondary">{offersCount} Offers</Text>
      <Icon name="chevron-down" color={COLORS.textSecondary} size={14} />
    </View>
  </TouchableOpacity>
);

export default OfferBanner;
