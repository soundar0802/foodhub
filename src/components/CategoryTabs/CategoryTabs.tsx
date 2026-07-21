import React, { useRef, useCallback, useEffect } from 'react';
import { ScrollView, TouchableOpacity, Text, TextInput, Animated, View, LayoutChangeEvent } from 'react-native';
import { cssInterop } from 'nativewind';
import { Category } from '../../types';
import { COLORS } from '../../constants/colors';
import Icon from '../Icon';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);
cssInterop(AnimatedTouchable, { className: 'style' });

export interface CategoryTabsProps {
  categories: Category[];
  selectedId: string;
  onSelect: (category: Category) => void;
  searchActive: boolean;
  searchValue: string;
  onChangeSearchValue: (value: string) => void;
  onToggleSearch: () => void;
}

const CategoryPill: React.FC<{
  category: Category;
  selected: boolean;
  onPress: () => void;
}> = ({ category, selected, onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, { toValue: value, useNativeDriver: true, friction: 6 }).start();
  };

  return (
    <AnimatedTouchable
      activeOpacity={0.85}
      onPress={onPress}
      onPressIn={() => animateTo(0.94)}
      onPressOut={() => animateTo(1)}
      className={`mr-2 flex-row items-center gap-1.5 rounded-pill border px-4 py-[9px] ${
        selected ? 'border-primary bg-primary' : 'border-border bg-card'
      }`}
      style={{ transform: [{ scale }] }}
    >
      <Text className={`text-sm font-semibold ${selected ? 'text-text-on-primary' : 'text-text-primary'}`}>
        {category.name}
      </Text>
    </AnimatedTouchable>
  );
};

const CategoryTabs: React.FC<CategoryTabsProps> = ({
  categories,
  selectedId,
  onSelect,
  searchActive,
  searchValue,
  onChangeSearchValue,
  onToggleSearch,
}) => {
  const listRef = useRef<ScrollView>(null);
  const offsetsRef = useRef<Record<string, { x: number; width: number }>>({});

  const scrollToCategory = useCallback((id: string) => {
    const layout = offsetsRef.current[id];
    if (layout && listRef.current) {
      listRef.current.scrollTo({
        x: Math.max(layout.x - 24, 0),
        animated: true,
      });
    }
  }, []);

  const handleSelect = (category: Category) => {
    onSelect(category);
    scrollToCategory(category.id);
  };

  useEffect(() => {
    scrollToCategory(selectedId);
  }, [selectedId, scrollToCategory]);

  const handleItemLayout = (id: string) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    offsetsRef.current[id] = { x, width };
  };

  return (
    <View className="flex-row items-center py-3">
      <TouchableOpacity
        className="ml-4 mr-2 h-10 w-10 items-center justify-center rounded-pill border border-border bg-card"
        activeOpacity={0.8}
        onPress={onToggleSearch}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Icon name={searchActive ? 'close' : 'search'} color={COLORS.textPrimary} size={18} />
      </TouchableOpacity>
      {searchActive ? (
        <TextInput
          autoFocus
          className="mr-4 w-[350px] rounded-pill border border-border bg-card px-4 py-2 text-sm text-text-primary"
          style={{ outlineStyle: 'none', outlineWidth: 0 } as never}
          placeholder="Search menu..."
          placeholderTextColor={COLORS.textMuted}
          value={searchValue}
          onChangeText={onChangeSearchValue}
          returnKeyType="search"
        />
      ) : (
        <ScrollView
          ref={listRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="pr-4"
        >
          {categories.map((item) => (
            <View key={item.id} onLayout={handleItemLayout(item.id)}>
              <CategoryPill category={item} selected={item.id === selectedId} onPress={() => handleSelect(item)} />
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default CategoryTabs;
