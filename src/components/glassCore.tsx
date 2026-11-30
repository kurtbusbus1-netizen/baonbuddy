import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { radius } from '../theme';
import { useTheme } from '../themeContext';
import { Gloss } from './Gloss';

/**
 * Glossy glass-style surface: a faint see-through fill, a thin light edge and a soft shine across the top.
 * `style` applies to the content box (padding, gap, direction); `outerStyle` to the shape itself.
 * `blur` adds a live blur of whatever scrolls underneath. Only the floating tab bar needs it:
 * cards sit on a plain background, so blurring there would cost speed and change nothing.
 */
export function GlassSurface({
  children,
  style,
  outerStyle,
  rounded = radius.lg,
  padded = true,
  blur = false,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  outerStyle?: StyleProp<ViewStyle>;
  rounded?: number;
  padded?: boolean;
  blur?: boolean;
}) {
  const { colors, dark } = useTheme();
  // Light mode: a soft drop shadow lifts the white cards off the page.
  const glossShadow: ViewStyle = dark ? {} : { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2 };
  const shape: ViewStyle = { borderRadius: rounded, overflow: 'hidden', borderWidth: 1, borderColor: colors.edge };
  if (!blur) {
    return (
      <View style={[shape, glossShadow, padded && { padding: 18 }, outerStyle, style]}>
        <LinearGradient colors={[colors.cardTop, colors.cardBottom]} style={StyleSheet.absoluteFill} />
        <Gloss />
        {children}
      </View>
    );
  }
  return (
    <BlurView intensity={dark ? 50 : 70} tint={dark ? 'dark' : 'light'} style={[shape, outerStyle]}>
      <View style={[{ backgroundColor: colors.barFill }, padded && { padding: 18 }, style]}>
        <Gloss />
        {children}
      </View>
    </BlurView>
  );
}
