import React from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable } from 'react-native';
import Icon, { IoniconName } from '../Icon';
import { COLORS } from '../../constants/colors';

export type PaymentMethod = 'googlepay' | 'card' | 'cash';

export interface PaymentMethodOption {
  key: PaymentMethod;
  label: string;
  icon: IoniconName;
  iconColor?: string;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  { key: 'googlepay', label: 'Google Pay', icon: 'logo-google', iconColor: '#4285F4' },
  { key: 'card', label: 'Card', icon: 'card-outline' },
  { key: 'cash', label: 'Cash', icon: 'cash-outline' },
];

export interface PaymentMethodModalProps {
  visible: boolean;
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  onClose: () => void;
}

const PaymentMethodModal: React.FC<PaymentMethodModalProps> = ({ visible, selected, onSelect, onClose }) => {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable
        className="flex-1 items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        onPress={onClose}
      >
        <Pressable className="w-full max-w-[420px] rounded-xl bg-card p-5" onPress={(e) => e.stopPropagation()}>
          <View className="mb-5 flex-row items-center justify-center">
            <Text className="text-lg font-bold text-text-primary">Choose Payment Method</Text>
            <TouchableOpacity
              className="absolute right-0 h-8 w-8 items-center justify-center rounded-full bg-background-alt"
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="close" color={COLORS.textSecondary} size={16} />
            </TouchableOpacity>
          </View>

          <View className="gap-3">
            {PAYMENT_METHODS.map((method) => {
              const isSelected = method.key === selected;
              return (
                <TouchableOpacity
                  key={method.key}
                  className={`flex-row items-center gap-3 rounded-pill border-[1.5px] px-4 py-3.5 ${
                    isSelected ? 'border-primary bg-primary' : 'border-border bg-card'
                  }`}
                  activeOpacity={0.85}
                  onPress={() => {
                    onSelect(method.key);
                    onClose();
                  }}
                >
                  <Icon
                    name={method.icon}
                    color={isSelected ? COLORS.white : method.iconColor ?? COLORS.textPrimary}
                    size={19}
                  />
                  <Text className={`text-sm font-bold ${isSelected ? 'text-text-on-primary' : 'text-text-primary'}`}>
                    {method.label}
                  </Text>
                  {isSelected ? (
                    <Icon name="checkmark-circle" color={COLORS.white} size={18} style={{ marginLeft: 'auto' }} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default PaymentMethodModal;
