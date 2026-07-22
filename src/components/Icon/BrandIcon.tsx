import React from 'react';
import { Text, TextStyle, StyleProp } from 'react-native';
import glyphMap from 'react-native-vector-icons/glyphmaps/FontAwesome6Free.json';

export type FA6BrandName = keyof typeof glyphMap;

export interface BrandIconProps {
  name: FA6BrandName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Renders a single glyph from FontAwesome6's brands font (e.g. the flat
 * Facebook "f" mark, which Ionicons only ships with a circular badge baked
 * in). Mirrors Icon.tsx's approach of reading the glyph map directly instead
 * of react-native-vector-icons' `createIconSet` — see that file for why.
 */
const BrandIcon: React.FC<BrandIconProps> = ({ name, size = 18, color = '#000000', style }) => {
  const glyph = glyphMap[name];
  const char = typeof glyph === 'number' ? String.fromCodePoint(glyph) : glyph;

  return (
    <Text
      selectable={false}
      className="fa6-brands-glyph"
      style={[
        { fontFamily: 'FontAwesome6Brands', fontSize: size, color, fontWeight: 'normal', fontStyle: 'normal' },
        style,
      ]}
    >
      {char}
    </Text>
  );
};

export default BrandIcon;
