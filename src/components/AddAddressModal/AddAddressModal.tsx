import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable, TextInput } from 'react-native';
import Icon from '../Icon';
import { COLORS } from '../../constants/colors';

export interface AddAddressModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (address: string) => void;
}

const POSTCODE_MAX_LENGTH = 8; // e.g. "EC1A 1BB", including the space
const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/;

function formatUkPostcode(raw: string): string {
  const cleaned = raw.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 7);
  if (cleaned.length <= 3) return cleaned;
  return `${cleaned.slice(0, -3)} ${cleaned.slice(-3)}`;
}

const AddAddressModal: React.FC<AddAddressModalProps> = ({ visible, onClose, onSave }) => {
  const [postcode, setPostcode] = useState('');
  const [postcodeConfirmed, setPostcodeConfirmed] = useState(false);
  const [postcodeError, setPostcodeError] = useState<string | null>(null);
  const [addressLine, setAddressLine] = useState('');

  useEffect(() => {
    if (visible) {
      setPostcode('');
      setPostcodeConfirmed(false);
      setPostcodeError(null);
      setAddressLine('');
    }
  }, [visible]);

  const handlePostcodeChange = (text: string) => {
    setPostcode(formatUkPostcode(text));
    setPostcodeError(null);
  };

  const handleConfirmPostcode = () => {
    if (!UK_POSTCODE_REGEX.test(postcode)) {
      setPostcodeError('Enter a valid UK postcode');
      return;
    }
    setPostcodeConfirmed(true);
  };

  const handleChangePostcode = () => {
    setPostcodeConfirmed(false);
  };

  const handleSaveAddress = () => {
    if (!addressLine.trim()) return;
    onSave(`${addressLine.trim()}, ${postcode}`);
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable
        className="flex-1 items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        onPress={onClose}
      >
        <Pressable className="w-full max-w-[420px] rounded-xl bg-card p-5" onPress={(e) => e.stopPropagation()}>
          <View className="mb-5 flex-row items-center justify-center">
            <Text className="text-lg font-bold text-text-primary">Add Delivery Address</Text>
            <TouchableOpacity
              className="absolute right-0 h-8 w-8 items-center justify-center rounded-full bg-background-alt"
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="close" color={COLORS.textSecondary} size={16} />
            </TouchableOpacity>
          </View>

          <Text className="mb-1.5 text-xs font-extrabold uppercase tracking-[0.5px] text-text-secondary">
            Postcode
          </Text>
          {postcodeConfirmed ? (
            <View className="mb-4 flex-row items-center justify-between rounded-sm border border-border bg-background-alt px-3 py-2.5">
              <Text className="text-sm font-semibold text-text-primary">{postcode}</Text>
              <TouchableOpacity onPress={handleChangePostcode} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text className="text-xs font-bold text-primary">Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View className="mb-4 flex-row gap-2.5">
                <TextInput
                  className="min-w-0 flex-1 rounded-sm border border-border bg-background-alt px-3 py-2.5 text-sm tracking-[2px] text-text-primary"
                  placeholder="Enter postcode"
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="characters"
                  keyboardType="default"
                  maxLength={POSTCODE_MAX_LENGTH}
                  value={postcode}
                  onChangeText={handlePostcodeChange}
                  autoFocus
                />
                <TouchableOpacity
                  className="items-center justify-center rounded-sm bg-primary px-5"
                  activeOpacity={0.85}
                  onPress={handleConfirmPostcode}
                >
                  <Text className="text-xs font-bold text-text-on-primary">Confirm</Text>
                </TouchableOpacity>
              </View>
              {postcodeError ? <Text className="-mt-3 mb-4 text-xs text-danger">{postcodeError}</Text> : null}
            </>
          )}

          {postcodeConfirmed ? (
            <>
              <Text className="mb-1.5 text-xs font-extrabold uppercase tracking-[0.5px] text-text-secondary">
                Address
              </Text>
              <TextInput
                className="mb-4 rounded-sm border border-border bg-background-alt px-3 py-2.5 text-sm text-text-primary"
                placeholder="Flat, building, street"
                placeholderTextColor={COLORS.textMuted}
                value={addressLine}
                onChangeText={setAddressLine}
                autoFocus
                multiline
              />
              <TouchableOpacity
                className={`items-center rounded-pill py-3 ${addressLine.trim() ? 'bg-primary' : 'bg-text-muted'}`}
                activeOpacity={addressLine.trim() ? 0.85 : 1}
                disabled={!addressLine.trim()}
                onPress={handleSaveAddress}
              >
                <Text className="text-sm font-bold text-text-on-primary">Save Address</Text>
              </TouchableOpacity>
            </>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default AddAddressModal;
