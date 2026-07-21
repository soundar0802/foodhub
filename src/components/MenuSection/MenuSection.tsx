import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FoodCard from '../FoodCard';
import HorizontalDragScrollView from '../HorizontalDragScrollView';
import { MenuSectionData, FoodItem } from '../../types';
import { useResponsive } from '../../hooks/useResponsive';

const NARROW_BREAKPOINT = 480;

export interface MenuSectionProps {
  section: MenuSectionData;
  priceMultiplier?: number;
  orderingDisabled?: boolean;
  onPressItem?: (item: FoodItem) => void;
  onPressAddItem?: (item: FoodItem) => void;
}

function uniqueSubcategories(items: FoodItem[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  items.forEach((item) => {
    if (item.subcategory && !seen.has(item.subcategory)) {
      seen.add(item.subcategory);
      result.push(item.subcategory);
    }
  });
  return result;
}

const MenuSection: React.FC<MenuSectionProps> = ({
  section,
  priceMultiplier = 1,
  orderingDisabled = false,
  onPressItem,
  onPressAddItem,
}) => {
  const { width, isTablet } = useResponsive();
  const columnWidthClass = width < NARROW_BREAKPOINT ? 'w-full' : isTablet ? 'w-1/3' : 'w-1/2';
  const subcategories = uniqueSubcategories(section.items);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  const visibleItems = selectedSubcategory
    ? section.items.filter((item) => item.subcategory === selectedSubcategory)
    : section.items;

  return (
    <View className="mt-5 px-4">
      <View className="mb-3">
        <Text className="text-lg font-extrabold tracking-[0.3px] text-text-primary">{section.title}</Text>
        {section.description ? (
          <Text className="mt-0.5 text-sm text-text-secondary">{section.description}</Text>
        ) : null}
      </View>

      {subcategories.length > 1 ? (
        <View className="-mx-4 mb-3">
          <HorizontalDragScrollView
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="flex-row gap-2 px-4"
          >
            <TouchableOpacity
              className={`rounded-pill border px-3 py-1.5 ${
                selectedSubcategory === null ? 'border-primary bg-primary' : 'border-border bg-card'
              }`}
              activeOpacity={0.85}
              onPress={() => setSelectedSubcategory(null)}
            >
              <Text
                className={`text-xs font-semibold ${
                  selectedSubcategory === null ? 'text-text-on-primary' : 'text-text-primary'
                }`}
              >
                All
              </Text>
            </TouchableOpacity>
            {subcategories.map((subcategory) => {
              const selected = selectedSubcategory === subcategory;
              return (
                <TouchableOpacity
                  key={subcategory}
                  className={`rounded-pill border px-3 py-1.5 ${
                    selected ? 'border-primary bg-primary' : 'border-border bg-card'
                  }`}
                  activeOpacity={0.85}
                  onPress={() => setSelectedSubcategory(subcategory)}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      selected ? 'text-text-on-primary' : 'text-text-primary'
                    }`}
                  >
                    {subcategory}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </HorizontalDragScrollView>
        </View>
      ) : null}

      <View className="-mx-1 flex-row flex-wrap">
        {visibleItems.map((item) => (
          <View key={item.id} className={`${columnWidthClass} px-1 pb-4`}>
            <FoodCard
              item={item}
              priceMultiplier={priceMultiplier}
              disabled={orderingDisabled}
              onPress={onPressItem}
              onPressAdd={onPressAddItem}
            />
          </View>
        ))}
      </View>
    </View>
  );
};

export default MenuSection;
