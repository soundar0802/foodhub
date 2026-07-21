import React from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable } from 'react-native';
import Icon, { IoniconName } from '../Icon';
import { COLORS } from '../../constants/colors';

export interface SignInModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectProvider?: (provider: 'apple' | 'google' | 'facebook' | 'microsoft') => void;
  onPressSignIn?: () => void;
}

const PROVIDERS: { key: 'apple' | 'google' | 'facebook' | 'microsoft'; label: string; icon: IoniconName; color: string }[] = [
  { key: 'apple', label: 'Sign in with Apple', icon: 'logo-apple', color: COLORS.textPrimary },
  { key: 'google', label: 'Sign in with Google', icon: 'logo-google', color: '#4285F4' },
  { key: 'facebook', label: 'Sign in with Facebook', icon: 'logo-facebook', color: '#1877F2' },
  { key: 'microsoft', label: 'Sign in with Microsoft', icon: 'logo-microsoft', color: '#00A4EF' },
];

const SignInModal: React.FC<SignInModalProps> = ({ visible, onClose, onSelectProvider, onPressSignIn }) => {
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
          <View className="mb-5 flex-row items-center justify-center">
            <Text className="text-lg font-bold text-text-primary">Sign in to continue</Text>
            <TouchableOpacity
              className="absolute right-0 h-8 w-8 items-center justify-center rounded-full bg-background-alt"
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="close" color={COLORS.textSecondary} size={16} />
            </TouchableOpacity>
          </View>

          <View className="gap-3">
            {PROVIDERS.map((provider) => (
              <TouchableOpacity
                key={provider.key}
                className="flex-row items-center gap-3 rounded-pill border border-border bg-card px-4 py-3.5"
                activeOpacity={0.8}
                onPress={() => onSelectProvider?.(provider.key)}
              >
                <Icon name={provider.icon} color={provider.color} size={19} />
                <Text className="text-sm font-bold text-text-primary">{provider.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View className="mt-4 rounded-md bg-background-alt p-3.5">
            <Text className="text-xs leading-4 text-text-secondary">
              Sign in to track orders, store payment info, customize delivery, access promotions, and receive
              updates. Your info stays secure with Google/Facebook/Apple/Microsoft login.
            </Text>
          </View>

          <View className="mt-4 flex-row items-center justify-center gap-1.5">
            <Text className="text-sm text-text-secondary">Have an account?</Text>
            <TouchableOpacity onPress={onPressSignIn} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
              <Text className="text-sm font-bold text-primary">Sign in</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default SignInModal;
