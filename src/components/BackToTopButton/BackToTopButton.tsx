import React from 'react';
import { TouchableOpacity } from 'react-native';
import { COLORS } from '../../constants/colors';
import { SHADOW } from '../../constants/spacing';
import Icon from '../Icon';

export interface BackToTopButtonProps {
  visible: boolean;
  onPress: () => void;
}

const BackToTopButton: React.FC<BackToTopButtonProps> = ({ visible, onPress }) => {
  if (!visible) return null;

  return (
    <TouchableOpacity
      className="absolute bottom-[30px] right-5 h-11 w-11 items-center justify-center rounded-full bg-primary"
      style={SHADOW}
      activeOpacity={0.85}
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Icon name="arrow-up" color={COLORS.white} size={20} />
    </TouchableOpacity>
  );
};

export default BackToTopButton;
