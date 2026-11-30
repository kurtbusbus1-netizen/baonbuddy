import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ExpenseRow } from '../components/ExpenseRow';
import { Button, Card, Empty, Muted, Ring, Screen, SectionTitle, Txt } from '../components/ui';
import { useStats, useStore } from '../store';
import { CATEGORIES, CategoryKey, radius } from '../theme';
import { useTheme } from '../themeContext';
import { Gloss } from '../components/Gloss';
import { DAY_SHORT, greeting, peso, prettyDate } from '../utils';

const CHART_H = 132;

export default function DashboardScreen() {
  const { colors, gradients } = useTheme();
  const { state } = useStore();
  const s = useStats();
  const nav = useNavigation();
  const [sel, setSel] = useState(6);
  const name = state.profile?.name ?? '';
  const maxBar = Math.max(s.baon, ...s.week.map((w) => w.total), 1) * 1.08;
  const recent = state.expenses.slice(0, 4);
  const pctUsed = s.baon ? s.usedToday / s.baon : 0;
  const over = s.left < 0;
  const selDay = s.week[sel];
  const spent = (k: CategoryKey) => s.byCategory[k] ?? 0;
  const cats = CATEGORIES.filter((c) => s.byCategory[c.key]).sort((a, b) => spent(b.key) - spent(a.key));

  const mini = (label: string, value: string) => (
    <View style={{ flex: 1 }}>
      <Txt size={11} color="rgba(255,255,255,0.7)">
        {label}
      </Txt>
      <Txt w="bold" size={15} color={colors.white} style={{ marginTop: 2 }}>
        {value}
      </Txt>
    </View>
  );

  return (
    <Screen
      title={`${greeting()}, ${name}`}
      subtitle={prettyDate()}
      right={
        <Pressable onPress={() => nav.navigate('Settings' as never)} accessibilityRole="button" accessibilityLabel="Open settings">
          <LinearGradient colors={gradients.primary} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <Gloss strength="strong" />
            <Txt w="black" size={17} color={colors.white}>
              {name.charAt(0).toUpperCase() || 'B'}
            </Txt>
          </LinearGradient>
        </Pressable>
      }
    >
      {/* Hero */}
      <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, padding: 20, gap: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)' }}>
        <Gloss strength="strong" />
        <View style={{ position: 'absolute', right: -50, top: -60, width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(255,255,255,0.06)' }} />
        <View style={{ position: 'absolute', right: 40, bottom: -70, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.05)' }} />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Txt size={13} color="rgba(255,255,255,0.75)">
              {over ? 'Over budget today' : 'Left to spend today'}
            </Txt>
            <Txt w="black" size={42} tabular numberOfLines={1} adjustsFontSizeToFit color={over ? '#FFB3B5' : colors.white} style={{ letterSpacing: -1.5, marginTop: 2 }}>
              {peso(Math.abs(s.left))}
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}>
              <Ionicons name={over ? 'warning' : 'wallet'} size={12} color={colors.white} />
              <Txt w="medium" size={12} color={colors.white}>
                of {peso(s.baon)} daily baon
              </Txt>
            </View>
          </View>
          <Ring size={92} stroke={9} value={pctUsed} label="Share of today's baon used" color={over ? '#FF8F92' : colors.mint} track="rgba(255,255,255,0.16)">
            <Txt w="black" size={20} color={colors.white}>
              {Math.round(pctUsed * 100)}%
            </Txt>
            <Txt size={10} color="rgba(255,255,255,0.7)">
              used
            </Txt>
          </Ring>
        </View>
        <View style={{ flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.16)', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14 }}>
          {mini('Spent today', peso(s.spentToday))}
          {mini('Baon saved', peso(s.savedFromBaonToday))}
          {mini('Total saved', peso(s.totalSaved))}
        </View>
      </LinearGradient>

      {/* Weekly chart */}
      <Card style={{ gap: 14 }}>
        <SectionTitle
          title="Spending this week"
          right={
            <View style={{ alignItems: 'flex-end' }}>
              <Txt w="bold" size={15} color={selDay.total > s.baon ? colors.danger : colors.text}>
                {peso(selDay.total)}
              </Txt>
              <Txt size={11} color={colors.muted}>
                {sel === 6 ? 'Today' : DAY_SHORT[selDay.date.getDay()]}
                {selDay.total > s.baon ? ' · over limit' : ''}
              </Txt>
            </View>
          }
        />
        <View>
          <View style={{ height: CHART_H, flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
            {s.week.map((w, i) => {
              const active = i === sel;
              const isOver = w.total > s.baon;
              const h = Math.max(6, (w.total / maxBar) * CHART_H);
              return (
                <Pressable
                  key={w.key}
                  onPress={() => setSel(i)}
                  accessibilityRole="button"
                  aria-selected={active}
                  accessibilityLabel={`${DAY_SHORT[w.date.getDay()]}: ${peso(w.total)} spent${isOver ? ', over the daily limit' : ''}`}
                  style={{ flex: 1, height: CHART_H, justifyContent: 'flex-end' }}
                >
                  {active ? (
                    // The selected day is a glossy, glowing bar.
                    <LinearGradient
                      colors={isOver ? [colors.danger, colors.dangerDark] : [gradients.hero[2], gradients.primary[1]]}
                      style={{ height: h, borderRadius: 10, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.55)', shadowColor: isOver ? colors.danger : colors.primary, shadowOpacity: 0.55, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }}
                    />
                  ) : (
                    <View style={{ height: h, borderRadius: 10, backgroundColor: isOver ? colors.dangerBar : colors.barSoft, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.22)' }} />
                  )}
                </Pressable>
              );
            })}
          </View>
          {/* daily limit line */}
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: (s.baon / maxBar) * CHART_H, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ flex: 1, height: 0, borderTopWidth: 1.5, borderColor: colors.faint, borderStyle: 'dashed' }} />
            <Txt size={10} color={colors.muted} style={{ paddingHorizontal: 2 }}>
              limit {peso(s.baon)}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            {s.week.map((w, i) => (
              <Txt key={w.key} w={i === sel ? 'bold' : 'regular'} size={11} color={i === sel ? colors.accentText : colors.muted} style={{ flex: 1, textAlign: 'center' }}>
                {DAY_SHORT[w.date.getDay()]}
              </Txt>
            ))}
          </View>
        </View>
      </Card>

      {/* Recent */}
      <Card>
        <SectionTitle
          title="Recent expenses"
          right={
            state.expenses.length > 0 ? (
              <Pressable onPress={() => nav.navigate('Activity' as never)} accessibilityRole="button" accessibilityLabel="View all expenses" hitSlop={12} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6 }}>
                <Txt w="bold" size={13} color={colors.accentText}>
                  View all
                </Txt>
                <Ionicons name="chevron-forward" size={14} color={colors.accentText} />
              </Pressable>
            ) : undefined
          }
        />
        {recent.length === 0 ? (
          <Empty icon="receipt-outline" title="No expenses yet" text="Tap the + button below to log your first one.">
            <Button label="Add an expense" icon="add" small onPress={() => nav.navigate('Add' as never)} style={{ marginTop: 6 }} />
          </Empty>
        ) : (
          <View style={{ marginTop: 6 }}>
            {recent.map((e, i) => (
              <ExpenseRow key={e.id} e={e} showDay divider={i > 0} />
            ))}
          </View>
        )}
      </Card>

      {/* Categories */}
      <Card style={{ gap: 14 }}>
        <SectionTitle title="Where it went" right="Last 7 days" />
        {s.weekTotal === 0 ? (
          <Muted>Nothing spent this week yet.</Muted>
        ) : (
          <>
            <View style={{ flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 }}>
              {cats.map((c) => (
                <View key={c.key} style={{ flex: spent(c.key), backgroundColor: c.color }} />
              ))}
            </View>
            <View style={{ gap: 12 }}>
              {cats.map((c) => (
                <View key={c.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.color }} />
                  <Txt w="medium" style={{ flex: 1 }}>
                    {c.label}
                  </Txt>
                  <Txt size={12} color={colors.muted}>
                    {Math.round((spent(c.key) / s.weekTotal) * 100)}%
                  </Txt>
                  <Txt w="bold" style={{ minWidth: 64, textAlign: 'right' }}>
                    {peso(spent(c.key))}
                  </Txt>
                </View>
              ))}
            </View>
          </>
        )}
      </Card>

      {/* Tip */}
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.tipBg, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: colors.tipIconBg }}>
        <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: colors.tipIconBg, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="bulb" size={20} color={colors.tipIcon} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt w="bold" size={13} color={colors.tipTitle}>
            Tip of the day
          </Txt>
          <Txt size={13} color={colors.tipText} style={{ marginTop: 2, lineHeight: 19 }}>
            Packed lunch twice a week can save you around {peso(Math.round((s.baon * 0.3 * 2 * 4) / 10) * 10)} a month.
          </Txt>
        </View>
      </View>
    </Screen>
  );
}
