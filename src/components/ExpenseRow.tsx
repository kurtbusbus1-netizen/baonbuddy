import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, View } from 'react-native';
import { Expense } from '../store';
import { categoryOf } from '../theme';
import { useTheme } from '../themeContext';
import { peso, timeLabel } from '../utils';
import { openExpenseEditor } from './ExpenseEditor';
import { IconTile, Txt } from './ui';

/** One expense in a list. Tap it to edit or delete. */
export const ExpenseRow = React.memo(function ExpenseRow({ e, showDay, divider }: { e: Expense; showDay?: boolean; divider?: boolean }) {
  const { colors } = useTheme();
  const cat = categoryOf(e.category);
  const when = showDay ? new Date(e.date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) + ' · ' + timeLabel(e.date) : timeLabel(e.date);
  return (
    <Pressable
      onPress={() => openExpenseEditor(e)}
      accessibilityRole="button"
      accessibilityLabel={`${e.note || cat.label}, ${cat.label}, ${peso(e.amount)}, ${when}`}
      accessibilityHint="Opens this expense to edit or delete"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 11,
        minHeight: 56,
        borderTopWidth: divider ? 1 : 0,
        borderTopColor: colors.divider,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <IconTile icon={cat.icon} color={cat.color} />
      <View style={{ flex: 1 }}>
        <Txt w="bold" size={14} numberOfLines={1}>
          {e.note || cat.label}
        </Txt>
        <Txt color={colors.muted} size={12} style={{ marginTop: 2 }}>
          {cat.label} · {when}
        </Txt>
      </View>
      <Txt w="bold" size={15} tabular>
        −{peso(e.amount)}
      </Txt>
      <Ionicons name="chevron-forward" size={16} color={colors.faint} />
    </Pressable>
  );
});
