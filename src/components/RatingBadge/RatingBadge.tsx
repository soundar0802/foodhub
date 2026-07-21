import React from 'react';
import { View, Text } from 'react-native';
import Icon from '../Icon';
import { COLORS } from '../../constants/colors';

export interface RatingBadgeProps {
  rating: number;
  reviewCount?: number;
  solid?: boolean;
}

const RatingBadge: React.FC<RatingBadgeProps> = ({ rating, reviewCount, solid = false }) => {
  return (
    <View
      className={`flex-row items-center self-start rounded-pill px-3 py-1 ${
        solid ? 'bg-card' : 'bg-background-alt'
      }`}
    >
      <Icon name="star" color={COLORS.starGold} size={14} style={{ marginRight: 4 }} />
      <Text className="text-sm font-semibold text-text-primary">{rating.toFixed(1)}</Text>
      {reviewCount !== undefined && (
        <Text className="ml-1 text-xs text-text-muted">
          ({reviewCount >= 1000 ? `${(reviewCount / 1000).toFixed(1)}K+` : reviewCount})
        </Text>
      )}
    </View>
  );
};

export default RatingBadge;
