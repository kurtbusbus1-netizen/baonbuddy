import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { useTheme } from '../themeContext';

/**
 * Page background: a soft glow in the theme color at the middle of the screen,
 * fading out to the plain base color (near-black in dark mode, near-white in light mode) at the edges.
 */
export function Backdrop() {
  const { colors, glow, dark, accent } = useTheme();
  const { width, height } = useWindowDimensions();
  const id = `glow-${accent}-${dark ? 'd' : 'l'}`;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}>
      <Svg width={width} height={height}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={glow.color} stopOpacity={glow.center} />
            <Stop offset="0.55" stopColor={glow.color} stopOpacity={glow.mid} />
            <Stop offset="1" stopColor={glow.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={width / 2} cy={height * 0.56} rx={Math.max(width * 0.95, 360)} ry={height * 0.6} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
