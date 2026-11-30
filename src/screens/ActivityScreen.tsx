import React, { useMemo, useState } from 'react';
import { ScrollView, SectionList, View } from 'react-native';
import { ExpenseRow } from '../components/ExpenseRow';
import { Card, Chip, Empty, ScreenHeader, ScreenShell, Txt, useStyles } from '../components/ui';
import { Expense, useStore, useToday } from '../store';
import { CATEGORIES, CategoryKey, radius } from '../theme';
import { useTheme } from '../themeContext';
import { addDays, dayKey, peso } from '../utils';

type Section = { key: string; total: number; data: Expense[] };

export default function ActivityScreen() {
  const { colors } = useTheme();
  const ui = useStyles();
  const { state } = useStore();
  const today = useToday();
  const [filter, setFilter] = useState<CategoryKey | 'all'>('all');

  const { sections, total, count } = useMemo(() => {
    const list = filter === 'all' ? state.expenses : state.expenses.filter((e) => e.category === filter);
    const map = new Map<string, Expense[]>();
    list.forEach((e) => {
      const k = dayKey(e.date);
      const bucket = map.get(k);
      if (bucket) bucket.push(e);
      else map.set(k, [e]);
    });
    const sections: Section[] = [...map.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([key, data]) => ({ key, data, total: data.reduce((s, e) => s + e.amount, 0) }));
    return { sections, count: list.length, total: list.reduce((s, e) => s + e.amount, 0) };
  }, [state.expenses, filter]);

  const dayLabel = (key: string) => {
    if (key === today) return 'Today';
    if (key === dayKey(addDays(new Date(), -1))) return 'Yesterday';
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <ScreenShell>
      {/* SectionList only renders the rows on screen, so long histories stay fast. */}
      <SectionList
        sections={sections}
        keyExtractor={(e) => e.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[ui.scroll, { gap: 0 }]}
        initialNumToRender={14}
        ListHeaderComponent={
          <View style={{ gap: 16, marginBottom: 8 }}>
            <ScreenHeader title="Activity" subtitle={`${count} expense${count === 1 ? '' : 's'} · ${peso(total)} total`} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 4, paddingVertical: 2 }} accessibilityRole="radiogroup" accessibilityLabel="Filter by category">
              <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
              {CATEGORIES.map((c) => (
                <Chip key={c.key} label={c.label} icon={c.icon} selected={filter === c.key} onPress={() => setFilter(c.key)} />
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <Card>
            <Empty icon="receipt-outline" title="Nothing here yet" text={filter === 'all' ? 'Expenses you log will appear here, grouped by day.' : 'No expenses in this category.'} />
          </Card>
        }
        renderSectionHeader={({ section }) => (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 14, paddingBottom: 8 }}>
            <Txt w="bold" size={13} color={colors.muted} accessibilityRole="header">
              {dayLabel(section.key)}
            </Txt>
            <Txt w="bold" size={13} color={colors.muted} tabular>
              {peso(section.total)}
            </Txt>
          </View>
        )}
        renderItem={({ item, index, section }) => {
          const first = index === 0;
          const last = index === section.data.length - 1;
          return (
            <View
              style={{
                backgroundColor: colors.card,
                paddingHorizontal: 18,
                paddingTop: first ? 6 : 0,
                paddingBottom: last ? 6 : 0,
                borderTopLeftRadius: first ? radius.lg : 0,
                borderTopRightRadius: first ? radius.lg : 0,
                borderBottomLeftRadius: last ? radius.lg : 0,
                borderBottomRightRadius: last ? radius.lg : 0,
              }}
            >
              <ExpenseRow e={item} divider={!first} />
            </View>
          );
        }}
      />
    </ScreenShell>
  );
}
