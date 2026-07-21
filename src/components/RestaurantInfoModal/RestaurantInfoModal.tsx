import React, { useMemo } from 'react';
import { Modal, View, Text, Image, TouchableOpacity, Pressable, ScrollView } from 'react-native';
import Icon, { IoniconName } from '../Icon';
import FoodHygieneRatingBanner from '../FoodHygieneRatingBanner';
import { COLORS } from '../../constants/colors';
import { RestaurantInfo, Category, MenuSectionData } from '../../types';
import { DayKey, getDayKey, getUkNow } from '../../utils/time';
import { useResponsive } from '../../hooks/useResponsive';

export interface RestaurantInfoModalProps {
  visible: boolean;
  restaurant: RestaurantInfo;
  categories: Category[];
  menuSections: MenuSectionData[];
  onClose: () => void;
}

const DAY_ORDER: { key: DayKey; label: string }[] = [
  { key: 'monday', label: 'Mon' },
  { key: 'tuesday', label: 'Tue' },
  { key: 'wednesday', label: 'Wed' },
  { key: 'thursday', label: 'Thu' },
  { key: 'friday', label: 'Fri' },
  { key: 'saturday', label: 'Sat' },
  { key: 'sunday', label: 'Sun' },
];

const CUISINE_COUNT = 3;

const SectionHeader: React.FC<{ icon: IoniconName; label: string }> = ({ icon, label }) => (
  <View className="mb-2 flex-row items-center gap-2">
    <Icon name={icon} color={COLORS.textSecondary} size={16} />
    <Text className="text-xs font-extrabold uppercase tracking-[0.5px] text-text-secondary">{label}</Text>
  </View>
);

const RestaurantInfoModal: React.FC<RestaurantInfoModalProps> = ({
  visible,
  restaurant,
  categories,
  menuSections,
  onClose,
}) => {
  const { isTablet } = useResponsive();
  const todayKey = useMemo(() => getDayKey(getUkNow()), []);
  const cuisines = categories.filter((category) => category.id !== 'all').slice(0, CUISINE_COUNT);
  const cuisineImages = useMemo(() => {
    const map: Record<string, MenuSectionData['items'][number]['image']> = {};
    menuSections.forEach((section) => {
      if (section.items[0]) map[section.id] = section.items[0].image;
    });
    return map;
  }, [menuSections]);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable
        className="flex-1 items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        onPress={onClose}
      >
        <Pressable
          className="w-full max-w-[580px] overflow-hidden rounded-xl bg-card"
          style={{ maxHeight: '85%' }}
          onPress={(e) => e.stopPropagation()}
        >
          <View className="flex-row items-center justify-between border-b border-divider px-5 py-4">
            <Text className="text-lg font-bold text-text-primary">{restaurant.name}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Icon name="close" color={COLORS.textSecondary} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerClassName="p-5">
            <SectionHeader icon="information-circle-outline" label="Info" />
            <View className="mb-5 rounded-md bg-background-alt p-3.5">
              <Text className="text-sm leading-5 text-text-secondary">
                Order your food online from {restaurant.name}. When it comes to great food, {restaurant.name} is the
                obvious choice for hundreds of happy customers. Try it once, love it forever.
              </Text>
            </View>

            <SectionHeader icon="location-outline" label="Location" />
            <View className="mb-5 rounded-md bg-background-alt p-3.5">
              <Text className="text-sm font-semibold text-text-primary">{restaurant.address}</Text>
            </View>

            <SectionHeader icon="time-outline" label="Delivery & Pickup" />
            <View className="mb-5 flex-row gap-3">
              <View className="flex-1 rounded-md bg-background-alt p-3.5">
                <Text className="text-xs font-extrabold uppercase tracking-[0.5px] text-text-secondary">
                  Delivery
                </Text>
                <Text className="mt-1 text-sm font-semibold text-text-primary">{restaurant.deliveryTime}</Text>
              </View>
              <View className="flex-1 rounded-md bg-background-alt p-3.5">
                <Text className="text-xs font-extrabold uppercase tracking-[0.5px] text-text-secondary">
                  Pickup
                </Text>
                <Text className="mt-1 text-sm font-semibold text-text-primary">{restaurant.pickupTime}</Text>
              </View>
            </View>

            <SectionHeader icon="shield-checkmark-outline" label="Food Hygiene Rating" />
            <View className="mb-5">
              <FoodHygieneRatingBanner inspectedOn={restaurant.hygieneInspectedOn} />
            </View>

            <SectionHeader icon="fast-food-outline" label="Cuisines" />
            <View className="mb-5 flex-row gap-4">
              {cuisines.map((cuisine) => {
                const image = cuisineImages[cuisine.id];
                return (
                  <View key={cuisine.id} className="flex-1 items-center">
                    <View className="h-16 w-16 overflow-hidden rounded-full bg-background-alt">
                      {image ? (
                        <Image source={image} className="h-full w-full" resizeMode="cover" />
                      ) : (
                        <View className="h-full w-full items-center justify-center">
                          <Icon name="restaurant-outline" color={COLORS.textMuted} size={22} />
                        </View>
                      )}
                    </View>
                    <Text className="mt-1.5 text-xs font-semibold text-text-primary" numberOfLines={1}>
                      {cuisine.name}
                    </Text>
                  </View>
                );
              })}
            </View>

            <SectionHeader icon="time-outline" label="Opening Hours" />
            {isTablet ? (
              <View className="overflow-hidden rounded-md border border-border">
                <View className="flex-row items-center justify-between bg-background-alt px-3.5 py-2">
                  <Text className="flex-1 text-xs font-extrabold uppercase text-text-secondary">Day</Text>
                  <Text className="w-36 text-right text-xs font-extrabold uppercase text-text-secondary">
                    Delivery
                  </Text>
                  <Text className="w-36 text-right text-xs font-extrabold uppercase text-text-secondary">
                    Pickup
                  </Text>
                </View>
                {DAY_ORDER.map(({ key, label }) => {
                  const hours = restaurant.hours[key];
                  const isToday = key === todayKey;
                  const range = `${hours.open} – ${hours.close}`;
                  return (
                    <View
                      key={key}
                      className={`flex-row items-center justify-between border-t border-border px-3.5 py-2.5 ${
                        isToday ? 'bg-primary-light' : ''
                      }`}
                    >
                      <Text
                        className={`flex-1 text-sm ${isToday ? 'font-extrabold text-white' : 'font-semibold text-text-primary'}`}
                      >
                        {label}
                      </Text>
                      <Text
                        className={`w-36 text-right text-xs ${isToday ? 'font-bold text-white' : 'text-text-secondary'}`}
                        numberOfLines={1}
                      >
                        {range}
                      </Text>
                      <Text
                        className={`w-36 text-right text-xs ${isToday ? 'font-bold text-white' : 'text-text-secondary'}`}
                        numberOfLines={1}
                      >
                        {range}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View className="gap-2">
                {DAY_ORDER.map(({ key, label }) => {
                  const hours = restaurant.hours[key];
                  const isToday = key === todayKey;
                  const range = `${hours.open} – ${hours.close}`;
                  return (
                    <View
                      key={key}
                      className={`rounded-md border p-3 ${
                        isToday ? 'border-primary bg-primary-light' : 'border-border bg-background-alt'
                      }`}
                    >
                      <View className="mb-2 flex-row items-center justify-between">
                        <Text
                          className={`text-sm font-extrabold ${isToday ? 'text-white' : 'text-text-primary'}`}
                        >
                          {label}
                        </Text>
                        {isToday ? (
                          <View className="rounded-pill bg-primary-dark px-2 py-0.5">
                            <Text className="text-[10px] font-bold uppercase text-white">Today</Text>
                          </View>
                        ) : null}
                      </View>
                      <View className="flex-row gap-4">
                        <View className="flex-1">
                          <Text
                            className={`text-[10px] font-extrabold uppercase tracking-[0.5px] ${
                              isToday ? 'text-white' : 'text-text-secondary'
                            }`}
                          >
                            Delivery
                          </Text>
                          <Text
                            className={`mt-0.5 text-xs font-semibold ${isToday ? 'text-white' : 'text-text-primary'}`}
                          >
                            {range}
                          </Text>
                        </View>
                        <View className="flex-1">
                          <Text
                            className={`text-[10px] font-extrabold uppercase tracking-[0.5px] ${
                              isToday ? 'text-white' : 'text-text-secondary'
                            }`}
                          >
                            Pickup
                          </Text>
                          <Text
                            className={`mt-0.5 text-xs font-semibold ${isToday ? 'text-white' : 'text-text-primary'}`}
                          >
                            {range}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default RestaurantInfoModal;
