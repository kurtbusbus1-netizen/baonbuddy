import React from 'react';
import { View } from 'react-native';
import { CATEGORIES, CategoryKey, radius } from '../theme';
import { useTheme } from '../themeContext';
import { IconTile, PressableScale, tap, Txt } from './ui';

/** Single-choice grid of expense categories. */
export function CategoryGrid({ value, onChange }: { value: CategoryKey; onChange: (c: CategoryKey) => void }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Category" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {CATEGORIES.map((c) => {
        const on = value === c.key;
        return (
          <PressableScale
            key={c.key}
            role="radio"
            label={c.label}
            selected={on}
            onPress={() => {
              tap();
              onChange(c.key);
            }}
            style={{ flexBasis: '30%', flexGrow: 1 }}
            innerStyle={{
              alignItems: 'center',
              gap: 8,
              paddingVertical: 14,
              borderRadius: radius.md,
              borderWidth: 1.5,
              borderColor: on ? c.color : 'transparent',
              backgroundColor: on ? c.color + '14' : colors.surface2,
            }}
          >
            <IconTile icon={c.icon} color={c.color} size={38} />
            <Txt w={on ? 'bold' : 'medium'} size={12} color={on ? colors.text : colors.muted}>
              {c.label}
            </Txt>
          </PressableScale>
        );
      })}
    </View>
  );
}
