import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, Image, ScrollView, TouchableOpacity, TextInput, Pressable, Animated } from 'react-native';
import { cssInterop } from 'nativewind';
import { CartItem, FoodItem, FoodSize } from '../../types';
import { getAddOnsForCategory, computeSizePrice, money } from '../../constants/cart';
import { COLORS } from '../../constants/colors';
import { useResponsive } from '../../hooks/useResponsive';
import { generateId } from '../../utils/id';
import Icon from '../Icon';

export interface FoodDetailsModalProps {
  item: FoodItem | null;
  visible: boolean;
  priceMultiplier?: number;
  orderingDisabled?: boolean;
  openingTime?: string;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
  onPressSchedule?: (cartItem: CartItem) => void;
}

const SIZES: { key: FoodSize; label: string }[] = [
  { key: 'small', label: 'Small' },
  { key: 'medium', label: 'Medium' },
  { key: 'large', label: 'Large' },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
cssInterop(AnimatedPressable, { className: 'style' });

const FoodDetailsModal: React.FC<FoodDetailsModalProps> = ({
  item,
  visible,
  priceMultiplier = 1,
  orderingDisabled = false,
  openingTime,
  onClose,
  onAddToCart,
  onPressSchedule,
}) => {
  const { height: screenHeight, isTablet } = useResponsive();
  const [size, setSize] = useState<FoodSize>('medium');
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [instructions, setInstructions] = useState('');
  const [qty, setQty] = useState(1);

  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(28)).current;

  useEffect(() => {
    if (item) {
      setSize('medium');
      setSelectedToppings([]);
      setInstructions('');
      setQty(1);
    }
  }, [item?.id]);

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.88);
      opacityAnim.setValue(0);
      translateYAnim.setValue(28);
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 9, tension: 90 }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(translateYAnim, { toValue: 0, useNativeDriver: true, friction: 9, tension: 90 }),
      ]).start();
    }
  }, [visible, scaleAnim, opacityAnim, translateYAnim]);

  if (!item) return null;

  const addOns = getAddOnsForCategory(item.categoryId);

  const toggleTopping = (name: string) => {
    setSelectedToppings((prev) => (prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]));
  };

  const toppingsTotal = addOns
    .filter((t) => selectedToppings.includes(t.name))
    .reduce((sum, t) => sum + t.price, 0);
  const unitPrice = computeSizePrice(item.price, size) * priceMultiplier + toppingsTotal;
  const subtotal = unitPrice * qty;

  const buildCartItem = (): CartItem => ({
    uid: generateId('c'),
    name: item.name,
    image: item.image,
    size,
    unitPrice,
    qty,
    toppings: selectedToppings,
    instructions: instructions.trim(),
  });

  const handleAddToCart = () => {
    if (orderingDisabled) return;
    onAddToCart(buildCartItem());
  };

  const handleScheduleOrder = () => {
    onPressSchedule?.(buildCartItem());
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable
        className={`flex-1 items-center justify-center ${isTablet ? 'p-4' : 'p-2'}`}
        style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        onPress={onClose}
      >
        <AnimatedPressable
          className={`w-full max-w-[640px] overflow-hidden bg-card ${isTablet ? 'rounded-xl' : 'rounded-md'}`}
          style={{
            maxHeight: screenHeight * 0.88,
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }, { translateY: translateYAnim }],
          }}
          onPress={(e) => e.stopPropagation()}
        >
          <View className="h-[240px] w-full bg-background-alt">
            <Image source={item.image} className="h-full w-full" resizeMode="cover" />
            <TouchableOpacity
              className="absolute right-3 top-3 h-[34px] w-[34px] items-center justify-center rounded-full"
              style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Icon name="close" color={COLORS.white} size={18} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: screenHeight * 0.44 }} contentContainerClassName="p-5">
            <Text className="text-xl font-bold text-text-primary">{item.name}</Text>
            <Text className="mt-2 text-sm text-text-secondary">{item.description}</Text>

            {(item.calories !== undefined || item.prepTimeMinutes !== undefined) && (
              <View className="mt-3 flex-row gap-5">
                {item.calories !== undefined && (
                  <View className="flex-row items-center gap-1">
                    <Icon name="flame-outline" color={COLORS.textSecondary} size={15} />
                    <Text className="text-sm text-text-secondary">{item.calories} kcal</Text>
                  </View>
                )}
                {item.prepTimeMinutes !== undefined && (
                  <View className="flex-row items-center gap-1">
                    <Icon name="time-outline" color={COLORS.textSecondary} size={15} />
                    <Text className="text-sm text-text-secondary">{item.prepTimeMinutes} mins prep</Text>
                  </View>
                )}
              </View>
            )}

            <View className="my-4 h-px bg-divider" />

            <Text className="mb-2 text-sm font-semibold text-text-primary">Size</Text>
            <View className="mb-4 flex-row flex-wrap gap-2">
              {SIZES.map((s) => {
                const selected = size === s.key;
                return (
                  <TouchableOpacity
                    key={s.key}
                    className={`min-w-[92px] items-center rounded-md border-[1.5px] px-3 py-2 ${
                      selected ? 'border-primary bg-primary' : 'border-border'
                    }`}
                    activeOpacity={0.85}
                    onPress={() => setSize(s.key)}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        selected ? 'text-text-on-primary' : 'text-text-primary'
                      }`}
                    >
                      {s.label}
                    </Text>
                    <Text className={`mt-0.5 text-xs ${selected ? 'text-text-on-primary' : 'text-text-secondary'}`}>
                      {money(computeSizePrice(item.price, s.key) * priceMultiplier)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text className="mb-2 text-sm font-semibold text-text-primary">Add-ons</Text>
            <View className="mb-4 flex-row flex-wrap gap-2">
              {addOns.map((topping) => {
                const selected = selectedToppings.includes(topping.name);
                return (
                  <TouchableOpacity
                    key={topping.name}
                    className={`grow basis-[47%] flex-row items-center gap-2 rounded-sm border-[1.5px] bg-card px-3 py-2 ${
                      selected ? 'border-primary' : 'border-border'
                    }`}
                    activeOpacity={0.85}
                    onPress={() => toggleTopping(topping.name)}
                  >
                    <View
                      className={`h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px] ${
                        selected ? 'border-primary bg-primary' : 'border-border'
                      }`}
                    >
                      {selected && <Icon name="checkmark" color={COLORS.white} size={13} />}
                    </View>
                    <View className="min-w-0 flex-1">
                      <Text className="text-sm text-text-primary" numberOfLines={2}>
                        {topping.name}
                      </Text>
                      <Text className="text-xs text-text-secondary">+{money(topping.price)}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text className="mb-2 text-sm font-semibold text-text-primary">Special Instructions</Text>
            <TextInput
              className="mb-4 min-h-[64px] rounded-md border-[1.5px] border-border p-3 text-sm text-text-primary"
              style={{ textAlignVertical: 'top' }}
              value={instructions}
              onChangeText={setInstructions}
              placeholder="Any special instructions..."
              placeholderTextColor={COLORS.textMuted}
              multiline
            />

            <View className="flex-row items-center justify-between">
              <Text className="mb-2 text-sm font-semibold text-text-primary">Quantity</Text>
              <View className="flex-row items-center gap-3 rounded-pill border-[1.5px] border-border px-2 py-1">
                <TouchableOpacity
                  className={`h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-primary ${
                    qty <= 1 ? 'opacity-40' : ''
                  }`}
                  disabled={qty <= 1}
                  onPress={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Icon name="remove" color={COLORS.primary} size={16} />
                </TouchableOpacity>
                <Text className="min-w-[18px] text-center text-base font-bold text-text-primary">{qty}</Text>
                <TouchableOpacity
                  className="h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-primary"
                  onPress={() => setQty((q) => q + 1)}
                >
                  <Icon name="add" color={COLORS.primary} size={16} />
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>

          <View className="flex-row items-center justify-between border-t border-divider px-5 py-4">
            <View>
              <Text className="text-xs text-text-secondary">Subtotal</Text>
              <Text className="text-lg font-bold text-text-primary">{money(subtotal)}</Text>
            </View>
            {orderingDisabled ? (
              <TouchableOpacity
                className="flex-row items-center gap-1.5 rounded-pill border-[1.5px] border-primary bg-card px-4 py-2"
                activeOpacity={0.85}
                onPress={handleScheduleOrder}
              >
                <Icon name="calendar-outline" color={COLORS.primary} size={15} />
                <Text className="text-sm font-bold text-primary">Schedule Order</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                className="flex-row items-center gap-1.5 rounded-pill bg-primary px-7 py-3"
                activeOpacity={0.85}
                onPress={handleAddToCart}
              >
                <Text className="text-base font-bold text-text-on-primary">Add To Cart</Text>
              </TouchableOpacity>
            )}
          </View>
        </AnimatedPressable>
      </Pressable>
    </Modal>
  );
};

export default FoodDetailsModal;
