import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { money } from '../../constants/cart';
import { COLORS } from '../../constants/colors';
import Icon from '../Icon';

export interface FloatingCartButtonProps {
  count: number;
  total: number;
  onPress: () => void;
}

const FloatingCartButton: React.FC<FloatingCartButtonProps> = ({ count, total, onPress }) => {
  if (count === 0) return null;

  return (
    <TouchableOpacity
      className="absolute bottom-5 flex-row items-center gap-3 self-center rounded-pill bg-primary px-5 py-3"
      style={{
        shadowColor: COLORS.primaryDark,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 18,
        elevation: 10,
      }}
      activeOpacity={0.9}
      onPress={onPress}
    >
      <Icon name="cart" color={COLORS.textOnPrimary} size={20} />
      <View>
        <Text className="text-sm font-bold text-text-on-primary">View Cart</Text>
        <Text className="text-xs text-text-on-primary opacity-90">
          {count} {count === 1 ? 'Item' : 'Items'} • {money(total)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default FloatingCartButton;
