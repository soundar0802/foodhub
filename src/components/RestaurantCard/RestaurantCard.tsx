import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, Image } from 'react-native';
import { cssInterop } from 'nativewind';
import RatingBadge from '../RatingBadge';
import Icon, { IoniconName } from '../Icon';
import FacebookIcon from '../Icon/FacebookIcon';
import { RestaurantInfo } from '../../types';
import { COLORS } from '../../constants/colors';
import { SHADOW } from '../../constants/spacing';
import { useResponsive } from '../../hooks/useResponsive';
import { DayHours } from '../../utils/time';

cssInterop(Animated.View, { className: 'style' });

export interface RestaurantCardProps {
  restaurant: RestaurantInfo;
  isOpen: boolean;
  todayHours: DayHours;
  fulfillment: 'delivery' | 'pickup';
  onChangeFulfillment: (fulfillment: 'delivery' | 'pickup') => void;
  onPressInfo?: () => void;
  onPressDetails?: () => void;
  onPressSchedule?: () => void;
  onPressGroupOrder?: () => void;
  scheduledLabel?: string | null;
}

const SOCIAL_LINKS: { key: keyof RestaurantInfo['socials']; icon: IoniconName; color: string }[] = [
  { key: 'facebook', icon: 'logo-facebook', color: '#1877F2' },
  { key: 'instagram', icon: 'logo-instagram', color: '#E1306C' },
  { key: 'tiktok', icon: 'logo-tiktok', color: '#010101' },
  { key: 'youtube', icon: 'logo-youtube', color: '#FF0000' },
];

const HALAL_LOGO_URL =
  'https://public.touch2success.com/static/d58dfa36edf2c5d7c7a94d434859fbaf/img/1757450625phpPfixyO.png';

const FULFILLMENT_OPTIONS: { key: 'delivery' | 'pickup'; label: string; icon: IoniconName }[] = [
  { key: 'delivery', label: 'Delivery', icon: 'car-outline' },
  { key: 'pickup', label: 'Pickup', icon: 'bag-handle-outline' },
];
const TRACK_PADDING = 4;
const SEGMENT_WIDTH = 104;
const TRACK_WIDTH = SEGMENT_WIDTH * FULFILLMENT_OPTIONS.length + TRACK_PADDING * 2;

const FulfillmentToggle: React.FC<{
  value: 'delivery' | 'pickup';
  onChange: (value: 'delivery' | 'pickup') => void;
}> = ({ value, onChange }) => {
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const index = FULFILLMENT_OPTIONS.findIndex((option) => option.key === value);
    Animated.spring(translateX, {
      toValue: index * SEGMENT_WIDTH,
      useNativeDriver: true,
      friction: 9,
      tension: 90,
    }).start();
  }, [value, translateX]);

  return (
    <View
      className="flex-row rounded-pill bg-background-alt"
      style={{ width: TRACK_WIDTH, padding: TRACK_PADDING }}
    >
      <Animated.View
        className="absolute rounded-pill bg-primary"
        style={{
          top: TRACK_PADDING,
          bottom: TRACK_PADDING,
          left: TRACK_PADDING,
          width: SEGMENT_WIDTH,
          transform: [{ translateX }],
          shadowColor: COLORS.primaryDark,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 5,
          elevation: 3,
        }}
      />
      {FULFILLMENT_OPTIONS.map((option) => {
        const selected = value === option.key;
        return (
          <TouchableOpacity
            key={option.key}
            className="flex-row items-center justify-center gap-1.5 py-1.5"
            style={{ width: SEGMENT_WIDTH }}
            activeOpacity={0.85}
            onPress={() => onChange(option.key)}
          >
            <Icon name={option.icon} color={selected ? COLORS.white : COLORS.textSecondary} size={13} />
            <Text className={`text-xs font-bold ${selected ? 'text-white' : 'text-text-secondary'}`}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const ActionButton: React.FC<{ icon: IoniconName; label: string; active?: boolean; onPress?: () => void }> = ({
  icon,
  label,
  active = false,
  onPress,
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, { toValue: value, useNativeDriver: true, friction: 7 }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        className={`flex-row items-center gap-2 rounded-pill border py-1 ${
          active ? 'border-success bg-success-bg' : 'border-card-line bg-card'
        }`}
        style={{ paddingLeft: 4, paddingRight: 12 }}
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={() => animateTo(0.96)}
        onPressOut={() => animateTo(1)}
      >
        <View
          className={`h-7 w-7 items-center justify-center rounded-full ${
            active ? 'bg-success' : 'bg-primary-light'
          }`}
        >
          <Icon name={active ? 'checkmark' : icon} color={COLORS.white} size={14} />
        </View>
        <Text className={`text-xs font-bold ${active ? 'text-success' : 'text-text-primary'}`}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  isOpen,
  todayHours,
  fulfillment,
  onChangeFulfillment,
  onPressInfo,
  onPressDetails,
  onPressSchedule,
  onPressGroupOrder,
  scheduledLabel,
}) => {
  const { isTablet } = useResponsive();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, translateY]);

  return (
    <Animated.View
      className="w-full max-w-[1000px] self-center z-10"
      style={{ marginTop: -144, marginHorizontal: 40, opacity: fadeAnim, transform: [{ translateY }] }}
    >
      <View
        className="bg-card px-5 py-5"
        style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, ...SHADOW }}
      >
        {isTablet ? (
          <View className="flex-row flex-wrap items-start gap-4">
            <View className="flex-1" style={{ minWidth: 200 }}>
              <View className="flex-row items-center gap-2">
                <Text className="text-[26px] font-semibold tracking-[0.2px] text-text-primary" numberOfLines={2}>
                  {restaurant.name}
                </Text>
                <Image source={{ uri: HALAL_LOGO_URL }} className="h-11 w-11" resizeMode="contain" />
              </View>

              <View className="mt-1 flex-row flex-wrap items-center justify-between gap-4">
                <View className="flex-row items-center gap-1.5">
                  <Icon name="location-sharp" color={COLORS.primary} size={15} />
                  <Text className="text-sm text-text-secondary" numberOfLines={1}>
                    {restaurant.address}
                  </Text>
                </View>

                <View className="flex-row items-center gap-3">
                  {SOCIAL_LINKS.filter(({ key }) => restaurant.socials[key]).map(({ key, icon, color }) => (
                    <TouchableOpacity key={key} activeOpacity={0.7} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                      {key === 'facebook' ? (
                        <FacebookIcon color={color} size={16} />
                      ) : (
                        <Icon name={icon} color={color} size={17} />
                      )}
                    </TouchableOpacity>
                  ))}

                  <View className="h-4 w-px bg-border" />

                  <TouchableOpacity
                    className="flex-row items-center gap-1 rounded-pill border border-card-line px-2.5 py-1"
                    activeOpacity={0.8}
                    onPress={onPressDetails}
                  >
                    <Icon name="information-circle-outline" color={COLORS.textSecondary} size={13} />
                    <Text className="text-xs font-bold text-text-secondary">Info</Text>
                  </TouchableOpacity>
                  <RatingBadge rating={restaurant.rating} reviewCount={restaurant.reviewCount} />
                </View>
              </View>

              <View className="mt-2 flex-row flex-wrap items-center justify-between gap-2">
                <View className="min-w-0 shrink flex-row flex-wrap items-center gap-2">
                  <FulfillmentToggle value={fulfillment} onChange={onChangeFulfillment} />

                  <TouchableOpacity
                    className={`flex-row items-center gap-1.5 rounded-pill px-2.5 py-1 ${
                      isOpen ? 'bg-success-bg' : 'bg-danger-bg'
                    }`}
                    activeOpacity={0.8}
                    onPress={onPressInfo}
                  >
                    <View className={`h-[7px] w-[7px] rounded-full ${isOpen ? 'bg-success' : 'bg-danger'}`} />
                    <Text className={`text-xs font-bold ${isOpen ? 'text-success' : 'text-danger'}`}>
                      {isOpen ? `Until ${todayHours.close}` : `Closed · Opens ${todayHours.open}`}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View className="flex-row flex-wrap items-center gap-2">
                  <ActionButton
                    icon="calendar-outline"
                    label={scheduledLabel ?? 'Schedule Order'}
                    active={!!scheduledLabel}
                    onPress={onPressSchedule}
                  />
                  <ActionButton icon="people-outline" label="Group Order" onPress={onPressGroupOrder} />
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View className="items-center gap-3.5">
            <View className="flex-row items-center justify-center gap-2">
              <Text className="text-center text-[20px] font-semibold tracking-[0.2px] text-text-primary" numberOfLines={2}>
                {restaurant.name}
              </Text>
              <Image source={{ uri: HALAL_LOGO_URL }} className="h-10 w-10" resizeMode="contain" />
            </View>

            <View className="flex-row items-center gap-1.5">
              <Icon name="location-sharp" color={COLORS.primary} size={15} />
              <Text className="text-sm text-text-secondary" numberOfLines={1}>
                {restaurant.address}
              </Text>
            </View>

            <View className="flex-row items-center gap-3">
              {SOCIAL_LINKS.filter(({ key }) => restaurant.socials[key]).map(({ key, icon, color }) => (
                <TouchableOpacity key={key} activeOpacity={0.7} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                  {key === 'facebook' ? (
                    <FacebookIcon color={color} size={16} />
                  ) : (
                    <Icon name={icon} color={color} size={17} />
                  )}
                </TouchableOpacity>
              ))}

              <View className="h-4 w-px bg-border" />

              <TouchableOpacity
                className="flex-row items-center gap-1 rounded-pill border border-card-line px-2.5 py-1"
                activeOpacity={0.8}
                onPress={onPressDetails}
              >
                <Icon name="information-circle-outline" color={COLORS.textSecondary} size={13} />
                <Text className="text-xs font-bold text-text-secondary">Info</Text>
              </TouchableOpacity>
              <RatingBadge rating={restaurant.rating} reviewCount={restaurant.reviewCount} />
            </View>

            <FulfillmentToggle value={fulfillment} onChange={onChangeFulfillment} />

            <TouchableOpacity
              className={`flex-row items-center gap-1.5 rounded-pill px-2.5 py-1 ${
                isOpen ? 'bg-success-bg' : 'bg-danger-bg'
              }`}
              activeOpacity={0.8}
              onPress={onPressInfo}
            >
              <View className={`h-[7px] w-[7px] rounded-full ${isOpen ? 'bg-success' : 'bg-danger'}`} />
              <Text className={`text-xs font-bold ${isOpen ? 'text-success' : 'text-danger'}`}>
                {isOpen ? `Until ${todayHours.close}` : `Closed · Opens ${todayHours.open}`}
              </Text>
            </TouchableOpacity>

            <View className="flex-row items-center justify-center gap-2">
              <ActionButton
                icon="calendar-outline"
                label={scheduledLabel ?? 'Schedule Order'}
                active={!!scheduledLabel}
                onPress={onPressSchedule}
              />
              <ActionButton icon="people-outline" label="Group Order" onPress={onPressGroupOrder} />
            </View>
          </View>
        )}
      </View>
    </Animated.View>
  );
};

export default RestaurantCard;
