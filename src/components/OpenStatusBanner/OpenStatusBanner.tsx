import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing } from 'react-native';
import { cssInterop } from 'nativewind';
import { COLORS } from '../../constants/colors';

cssInterop(Animated.View, { className: 'style' });

export interface OpenStatusBannerProps {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

const PulsingDot: React.FC<{ color: string }> = ({ color }) => {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });

  return (
    <View className="h-2 w-2 items-center justify-center">
      <Animated.View
        className="absolute h-2 w-2 rounded-full"
        style={{ backgroundColor: color, transform: [{ scale }], opacity }}
      />
      <View className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
    </View>
  );
};

const OpenStatusBanner: React.FC<OpenStatusBannerProps> = ({ isOpen, openTime, closeTime }) => {
  const accent = isOpen ? COLORS.success : COLORS.danger;

  return (
    <View
      className="mt-4 w-full max-w-[1000px] self-center flex-row items-center justify-between rounded-[10px] border bg-card px-5 py-3"
      style={{ borderColor: accent, marginHorizontal: 56 }}
    >
      <View className="min-w-0 shrink flex-row items-center gap-2.5">
        <PulsingDot color={accent} />
        <Text className="shrink-0 text-sm font-extrabold" style={{ color: accent }}>
          {isOpen ? 'Open Now' : 'Closed Now'}
        </Text>
        <View className="h-3 w-px shrink-0 bg-border" />
        <Text className="shrink text-xs text-text-secondary" numberOfLines={1}>
          {isOpen ? 'Accepting orders' : "We'll be back soon"}
        </Text>
      </View>

      <Text className="ml-2 shrink-0 text-xs font-bold" numberOfLines={1} style={{ color: accent }}>
        {isOpen ? `Closes ${closeTime}` : `Opens ${openTime}`}
      </Text>
    </View>
  );
};

export default OpenStatusBanner;
