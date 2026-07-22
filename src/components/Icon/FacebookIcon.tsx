import React from 'react';
import Svg, { Path } from 'react-native-svg';

export interface FacebookIconProps {
  size?: number;
  color?: string;
}

// Ionicons only ships "logo-facebook", which bakes in Facebook's circular
// badge. This is just the "f" mark on its own, matching the other social
// glyphs (Instagram, TikTok, YouTube) that don't have a background shape.
const FacebookIcon: React.FC<FacebookIconProps> = ({ size = 18, color = '#1877F2' }) => (
  <Svg width={size} height={size} viewBox="0 0 320 512" fill={color}>
    <Path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z" />
  </Svg>
);

export default FacebookIcon;
