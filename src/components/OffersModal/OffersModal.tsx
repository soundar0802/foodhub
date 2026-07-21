import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable } from 'react-native';
import Icon from '../Icon';
import { COLORS } from '../../constants/colors';

export interface OfferItem {
  code: string;
  title: string;
  subtitle: string;
  details: string[];
}

export interface OffersModalProps {
  visible: boolean;
  offers: OfferItem[];
  onClose: () => void;
}

const OffersModal: React.FC<OffersModalProps> = ({ visible, offers, onClose }) => {
  const [expandedCode, setExpandedCode] = useState<string | null>(offers[0]?.code ?? null);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable
        className="flex-1 items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        onPress={onClose}
      >
        <Pressable
          className="w-full max-w-[420px] rounded-xl bg-card p-5"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-xl font-bold text-text-primary">Offers</Text>
            <TouchableOpacity
              className="h-8 w-8 items-center justify-center rounded-full bg-background-alt"
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="close" color={COLORS.textSecondary} size={16} />
            </TouchableOpacity>
          </View>

          <View className="gap-3">
            {offers.map((offer) => {
              const expanded = expandedCode === offer.code;
              return (
                <View key={offer.code} className="overflow-hidden rounded-md border border-border">
                  <TouchableOpacity
                    className="flex-row items-center gap-3 p-3"
                    activeOpacity={0.7}
                    onPress={() => setExpandedCode(expanded ? null : offer.code)}
                  >
                    <View className="h-10 w-10 items-center justify-center rounded-full bg-primary">
                      <Icon name="pricetag" color={COLORS.white} size={16} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-text-primary">{offer.title}</Text>
                      <Text className="mt-0.5 text-xs text-text-secondary">{offer.subtitle}</Text>
                    </View>
                    <Icon name={expanded ? 'chevron-up' : 'chevron-down'} color={COLORS.textSecondary} size={16} />
                  </TouchableOpacity>

                  {expanded ? (
                    <View className="gap-2 border-t border-divider px-3 pb-3 pt-3">
                      {offer.details.map((detail) => (
                        <View key={detail} className="flex-row items-center gap-2">
                          <Icon name="checkmark-circle-outline" color={COLORS.success} size={15} />
                          <Text className="flex-1 text-xs text-text-secondary">{detail}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default OffersModal;
