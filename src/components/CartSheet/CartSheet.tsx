import React from 'react';
import { Modal, View, Text, Image, TouchableOpacity, Pressable, ScrollView } from 'react-native';
import { CartItem } from '../../types';
import { computeCartTotals, money } from '../../constants/cart';
import { RADIUS } from '../../constants/spacing';
import { COLORS } from '../../constants/colors';
import { useResponsive } from '../../hooks/useResponsive';
import Icon from '../Icon';

export interface CartSheetProps {
  visible: boolean;
  items: CartItem[];
  onClose: () => void;
  onIncrease: (uid: string) => void;
  onDecrease: (uid: string) => void;
  onRemove: (uid: string) => void;
  onCheckout: () => void;
}

const CartSheet: React.FC<CartSheetProps> = ({
  visible,
  items,
  onClose,
  onIncrease,
  onDecrease,
  onRemove,
  onCheckout,
}) => {
  const { height: screenHeight, isTablet } = useResponsive();

  const { subtotal, tax, delivery, grandTotal } = computeCartTotals(items);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable
        className="flex-1 justify-end"
        style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        onPress={onClose}
      >
        <Pressable
          className="w-full max-w-[480px] self-end rounded-t-xl bg-card p-5"
          style={{
            maxHeight: screenHeight * 0.85,
            borderBottomLeftRadius: isTablet ? RADIUS.xl : 0,
          }}
          onPress={(e) => e.stopPropagation()}
        >
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-xl font-bold text-text-primary">Your Cart</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Icon name="close" color={COLORS.textSecondary} size={20} />
            </TouchableOpacity>
          </View>

          {items.length === 0 ? (
            <View className="items-center justify-center py-12">
              <Icon name="cart-outline" color={COLORS.textMuted} size={40} style={{ marginBottom: 12 }} />
              <Text className="text-center text-base text-text-secondary">Your cart is empty</Text>
            </View>
          ) : (
            <>
              <ScrollView style={{ maxHeight: screenHeight * 0.4 }}>
                {items.map((item) => (
                  <View key={item.uid} className="flex-row gap-3 border-b border-divider py-3">
                    <Image source={item.image} className="h-14 w-14 rounded-sm bg-background-alt" />
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-text-primary" numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text className="mb-2 mt-0.5 text-xs text-text-secondary" numberOfLines={1}>
                        {item.size.charAt(0).toUpperCase() + item.size.slice(1)}
                        {item.toppings.length > 0 ? ` • ${item.toppings.join(', ')}` : ' • No extra toppings'}
                      </Text>
                      <View className="flex-row items-center gap-2">
                        <TouchableOpacity
                          className={`h-6 w-6 items-center justify-center rounded-full border border-border ${
                            item.qty <= 1 ? 'opacity-40' : ''
                          }`}
                          disabled={item.qty <= 1}
                          onPress={() => onDecrease(item.uid)}
                        >
                          <Icon name="remove" color={COLORS.textPrimary} size={14} />
                        </TouchableOpacity>
                        <Text className="min-w-[14px] text-center text-sm font-semibold text-text-primary">
                          {item.qty}
                        </Text>
                        <TouchableOpacity
                          className="h-6 w-6 items-center justify-center rounded-full border border-border"
                          onPress={() => onIncrease(item.uid)}
                        >
                          <Icon name="add" color={COLORS.textPrimary} size={14} />
                        </TouchableOpacity>
                        <Text className="ml-auto text-sm font-bold text-text-primary">
                          {money(item.unitPrice * item.qty)}
                        </Text>
                        <TouchableOpacity className="ml-2" onPress={() => onRemove(item.uid)}>
                          <Text className="text-xs text-text-muted">Remove</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <View className="mt-3 border-t-[1.5px] border-divider pt-3">
                <View className="mb-1 flex-row justify-between">
                  <Text className="text-sm text-text-secondary">Subtotal</Text>
                  <Text className="text-sm font-medium text-text-primary">{money(subtotal)}</Text>
                </View>
                <View className="mb-1 flex-row justify-between">
                  <Text className="text-sm text-text-secondary">Tax (5%)</Text>
                  <Text className="text-sm font-medium text-text-primary">{money(tax)}</Text>
                </View>
                <View className="mb-1 flex-row justify-between">
                  <Text className="text-sm text-text-secondary">Delivery</Text>
                  <Text className="text-sm font-medium text-text-primary">{money(delivery)}</Text>
                </View>
                <View className="mb-4 mt-2 flex-row justify-between">
                  <Text className="text-base font-bold text-text-primary">Grand Total</Text>
                  <Text className="text-base font-bold text-text-primary">{money(grandTotal)}</Text>
                </View>
                <TouchableOpacity
                  className="items-center rounded-pill bg-primary py-3"
                  activeOpacity={0.85}
                  onPress={onCheckout}
                >
                  <Text className="text-base font-bold text-text-on-primary">Checkout</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default CartSheet;
