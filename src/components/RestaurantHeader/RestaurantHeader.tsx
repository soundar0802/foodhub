import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, TouchableOpacity, Modal, Pressable, Animated } from 'react-native';
import { cssInterop } from 'nativewind';
import Icon, { IoniconName } from '../Icon';
import { COLORS } from '../../constants/colors';
import { SHADOW } from '../../constants/spacing';
import { useResponsive } from '../../hooks/useResponsive';

cssInterop(Animated.View, { className: 'style' });

const HEADER_LOGO_URL =
  'https://public.touch2success.com/static/d58dfa36edf2c5d7c7a94d434859fbaf/img/1783516398phprqlkHO.png';

const NAV_ITEMS: { key: string; label: string; icon: IoniconName }[] = [
  { key: 'order', label: 'Order Now', icon: 'restaurant-outline' },
  { key: 'about', label: 'About', icon: 'information-circle-outline' },
  { key: 'orders', label: 'Orders', icon: 'receipt-outline' },
  { key: 'reviews', label: 'Reviews', icon: 'star-outline' },
  { key: 'more', label: 'More', icon: 'grid-outline' },
];

const NavItem: React.FC<{ label: string; icon: IoniconName; onPress?: () => void }> = ({
  label,
  icon,
  onPress,
}) => (
  <TouchableOpacity
    className="flex-row items-center gap-3 border-b border-divider px-5 py-3.5"
    activeOpacity={0.6}
    onPress={onPress}
  >
    <Icon name={icon} color={COLORS.textSecondary} size={18} />
    <Text className="flex-1 text-base font-semibold text-text-primary">{label}</Text>
    <Icon name="chevron-forward" color={COLORS.textMuted} size={16} />
  </TouchableOpacity>
);

const MobileMenu: React.FC<{ visible: boolean; onClose: () => void; onNavigateHome?: () => void }> = ({
  visible,
  onClose,
  onNavigateHome,
}) => {
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(-16)).current;

  useEffect(() => {
    if (visible) {
      opacityAnim.setValue(0);
      translateYAnim.setValue(-16);
      Animated.parallel([
        Animated.timing(opacityAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(translateYAnim, { toValue: 0, useNativeDriver: true, friction: 9, tension: 90 }),
      ]).start();
    }
  }, [visible, opacityAnim, translateYAnim]);

  const handleNavItemPress = () => {
    onClose();
    onNavigateHome?.();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View className="flex-1">
        {/* Header replica: stays fully bright and interactive — the close button lives
            here, inside the modal, so it never has to reach through to the real header. */}
        <View className="flex-row items-center justify-between border-b border-border bg-card px-5 py-3">
          <TouchableOpacity activeOpacity={0.8} onPress={handleNavItemPress}>
            <Image source={{ uri: HEADER_LOGO_URL }} className="h-11 w-24" resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity
            className="h-10 w-10 items-center justify-center rounded-pill border border-border bg-card"
            activeOpacity={0.8}
            onPress={onClose}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Icon name="close" color={COLORS.textPrimary} size={20} />
          </TouchableOpacity>
        </View>

        <Pressable className="flex-1" style={{ backgroundColor: 'rgba(20,15,10,0.45)' }} onPress={onClose}>
          <Animated.View
            className="overflow-hidden rounded-b-2xl bg-card"
            style={{ opacity: opacityAnim, transform: [{ translateY: translateYAnim }], ...SHADOW }}
            onStartShouldSetResponder={() => true}
          >
            {NAV_ITEMS.map((item) => (
              <NavItem key={item.key} label={item.label} icon={item.icon} onPress={handleNavItemPress} />
            ))}
          </Animated.View>
        </Pressable>
      </View>
    </Modal>
  );
};

export interface RestaurantHeaderProps {
  onNavigateHome?: () => void;
}

export default function RestaurantHeader({ onNavigateHome }: RestaurantHeaderProps = {}) {
  const { isTablet } = useResponsive();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <View className="border-b border-border bg-card">
      <View className="w-full max-w-[1400px] flex-row items-center justify-between self-center px-5 py-3">
        <TouchableOpacity activeOpacity={0.8} onPress={onNavigateHome}>
          <Image source={{ uri: HEADER_LOGO_URL }} className="h-11 w-24" resizeMode="contain" />
        </TouchableOpacity>

        {isTablet ? (
          <View className="flex-row flex-wrap items-center gap-x-6 gap-y-2">
            {NAV_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.key}
                className="flex-row items-center gap-1.5"
                activeOpacity={0.7}
                onPress={onNavigateHome}
              >
                <Icon name={item.icon} color={COLORS.textPrimary} size={15} />
                <Text className="text-sm font-semibold text-text-primary">{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <TouchableOpacity
            className="h-10 w-10 items-center justify-center rounded-pill border border-border bg-card"
            activeOpacity={0.8}
            onPress={() => setIsMenuOpen(true)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Icon name="menu-outline" color={COLORS.textPrimary} size={20} />
          </TouchableOpacity>
        )}
      </View>

      {!isTablet ? (
        <MobileMenu visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} onNavigateHome={onNavigateHome} />
      ) : null}
    </View>
  );
}
