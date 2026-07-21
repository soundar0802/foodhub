import React, { useRef, useState } from 'react';
import { View, Text, Image, TouchableOpacity, Animated } from 'react-native';
import { cssInterop } from 'nativewind';
import { FoodItem } from '../../types';
import { COLORS } from '../../constants/colors';
import Icon from '../Icon';

export interface FoodCardProps {
  item: FoodItem;
  currencySymbol?: string;
  priceMultiplier?: number;
  disabled?: boolean;
  onPress?: (item: FoodItem) => void;
  onPressAdd?: (item: FoodItem) => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);
cssInterop(AnimatedTouchable, { className: 'style' });

const FoodCard: React.FC<FoodCardProps> = ({
  item,
  currencySymbol = '£',
  priceMultiplier = 1,
  disabled = false,
  onPress,
  onPressAdd,
}) => {
  const displayPrice = item.price * priceMultiplier;
  const scale = useRef(new Animated.Value(1)).current;
  const [justAdded, setJustAdded] = useState(false);

  const animateTo = (value: number) => {
    Animated.spring(scale, { toValue: value, friction: 7, useNativeDriver: true }).start();
  };

  const handlePressAdd = () => {
    if (disabled) return;
    onPressAdd?.(item);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 700);
  };

  return (
    <AnimatedTouchable
      activeOpacity={0.9}
      onPress={() => onPress?.(item)}
      onPressIn={() => animateTo(0.97)}
      onPressOut={() => animateTo(1)}
      className="flex-row items-center gap-3 rounded-lg border border-border bg-card p-3"
      style={{ transform: [{ scale }] }}
    >
      <View className="flex-1 pr-1">
        <Text className="text-[15px] font-bold text-text-primary" numberOfLines={1}>
          {item.name}
        </Text>
        <Text className="mt-1 text-xs leading-4 text-text-secondary" numberOfLines={2}>
          {item.description}
        </Text>
        <Text className="mt-2 text-base font-extrabold text-text-primary">
          {currencySymbol}
          {displayPrice.toFixed(2)}
        </Text>
      </View>

      <View className="h-[84px] w-[84px] shrink-0 overflow-hidden rounded-md bg-background-alt">
        <Image source={item.image} className="h-full w-full" resizeMode="cover" />
        {item.tag ? (
          <View className="absolute left-1 top-1 rounded-[4px] bg-primary px-1 py-0.5">
            <Text className="text-[8px] font-extrabold tracking-[0.3px] text-white">{item.tag}</Text>
          </View>
        ) : null}
      </View>

      <View
        className={`absolute bottom-[-14px] right-[62px] h-[34px] w-[34px] items-center justify-center rounded-full ${
          disabled ? 'bg-text-muted' : justAdded ? 'bg-success' : 'bg-primary'
        }`}
        style={{
          shadowColor: disabled ? COLORS.shadow : COLORS.primaryDark,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.35,
          shadowRadius: 6,
          elevation: 5,
        }}
      >
        <TouchableOpacity
          activeOpacity={disabled ? 1 : 0.8}
          disabled={disabled}
          onPress={handlePressAdd}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name={disabled ? 'time-outline' : justAdded ? 'checkmark' : 'add'} color={COLORS.white} size={disabled ? 16 : 20} />
        </TouchableOpacity>
      </View>
    </AnimatedTouchable>
  );
};

export default FoodCard;
