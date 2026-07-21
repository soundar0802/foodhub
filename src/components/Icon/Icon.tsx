import React from 'react';
import { Text, TextStyle, StyleProp } from 'react-native';
import glyphMap from 'react-native-vector-icons/glyphmaps/Ionicons.json';

export type IoniconName = keyof typeof glyphMap;

export interface IconProps {
  name: IoniconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Renders a single glyph from the Ionicons font. Reads the glyph map directly
 * instead of react-native-vector-icons' `createIconSet` — that helper pulls in
 * a Flow-typed TurboModule spec file that neither our web (webpack/babel) nor
 * this minimal setup is configured to strip, and it's only needed for the
 * (unused here) imperative `getImageSource` API.
 */
const Icon: React.FC<IconProps> = ({ name, size = 18, color = '#000000', style }) => {
  const glyph = glyphMap[name];
  const char = typeof glyph === 'number' ? String.fromCodePoint(glyph) : glyph;

  return (
    <Text
      selectable={false}
      className="ionicon-glyph"
      style={[
        { fontFamily: 'Ionicons', fontSize: size, color, fontWeight: 'normal', fontStyle: 'normal' },
        style,
      ]}
    >
      {char}
    </Text>
  );
};

export default Icon;
