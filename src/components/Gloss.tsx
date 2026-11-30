import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { useTheme } from '../themeContext';

/**
 * Glossy shine, like light on curved glass: a curved white reflection over the top half,
 * plus a bright rim along the top edge.
 * Place it as the first child of a rounded container that has `overflow: 'hidden'`.
 * `strength`: 'soft' for glass cards and bars, 'strong' for colored buttons and the hero card.
 */
export function Gloss({ strength = 'soft' }: { strength?: 'soft' | 'strong' }) {
  const { dark } = useTheme();
  const strong = strength === 'strong';
  const top = strong ? 0.36 : dark ? 0.15 : 0.85;
  const rim = strong ? 0.6 : dark ? 0.3 : 1;
  const id = `gloss-${strength}-${dark ? 'd' : 'l'}`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <SvgGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={top} />
            <Stop offset="0.9" stopColor="#FFFFFF" stopOpacity={0} />
          </SvgGradient>
        </Defs>
        {/* An ellipse hanging in from above gives the reflection its curved lower edge. */}
        <Ellipse cx="50%" cy="-8%" rx="62%" ry="54%" fill={`url(#${id})`} />
      </Svg>
      <View style={{ position: 'absolute', left: 16, right: 16, top: 0, height: 1, backgroundColor: `rgba(255,255,255,${rim})` }} />
      {strong ? (
        // Slight shade at the bottom makes colored surfaces look rounded.
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.16)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '38%' }} />
      ) : null}
    </View>
  );
}
