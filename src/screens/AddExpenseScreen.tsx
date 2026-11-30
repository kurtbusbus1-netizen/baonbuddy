import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useRef, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { CategoryGrid } from '../components/CategoryGrid';
import { ExpenseRow } from '../components/ExpenseRow';
import { Button, Card, Chip, Empty, Field, FieldError, IconTile, Label, PressableScale, Progress, Screen, SectionTitle, showToast, tap, Txt, useStyles, webNoOutline } from '../components/ui';
import { useStats, useStore } from '../store';
import { CategoryKey, categoryOf, font, radius } from '../theme';
import { useTheme } from '../themeContext';
import { addDays, amountError, cleanAmount, parseAmount, peso } from '../utils';

const DEFAULT_QUICK: { note: string; category: CategoryKey; amount: number }[] = [
  { note: 'Jeep fare', category: 'transport', amount: 13 },
  { note: 'Lunch', category: 'food', amount: 75 },
  { note: 'Load promo', category: 'load', amount: 50 },
];
const DATES = ['Today', 'Yesterday', '2 days ago'];

export default function AddExpenseScreen() {
  const { colors } = useTheme();
  const ui = useStyles();
  const { dispatch } = useStore();
  const s = useStats();
  const amountRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryKey>('food');
  const [note, setNote] = useState('');
  const [dayOffset, setDayOffset] = useState(0);
  const [tried, setTried] = useState(false);

  const value = parseAmount(amount);
  const error = tried ? amountError(value) : null;
  const counts = dayOffset === 0 ? value : 0;
  const afterLeft = s.left - counts;
  const afterPct = s.baon ? (s.usedToday + counts) / s.baon : 0;
  const quick = s.quick.length >= 3 ? s.quick : DEFAULT_QUICK;
  const cat = categoryOf(category);

  const log = (a: number, c: CategoryKey, n: string, offset: number) => {
    const d = addDays(new Date(), -offset);
    if (offset > 0) d.setHours(12, 0, 0, 0);
    dispatch({ type: 'addExpense', expense: { amount: a, category: c, note: n.trim(), date: d.toISOString() } });
    tap('success');
    showToast(`Saved ${peso(a)} · ${categoryOf(c).label}`);
  };

  const save = () => {
    setTried(true);
    if (amountError(value)) {
      tap('warning');
      amountRef.current?.focus();
      return;
    }
    log(value, category, note, dayOffset);
    setAmount('');
    setNote('');
    setDayOffset(0);
    setTried(false);
  };

  return (
    <Screen title="Add an expense" subtitle="Takes less than 10 seconds">
      <Card style={{ gap: 20 }}>
        {/* Amount */}
        <View style={{ alignItems: 'center', gap: 6, paddingTop: 4 }}>
          <Label>Amount</Label>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Txt w="black" size={34} color={value > 0 ? colors.text : colors.faint}>
              ₱
            </Txt>
            <TextInput
              ref={amountRef}
              value={amount}
              onChangeText={(t) => setAmount(cleanAmount(t))}
              keyboardType="decimal-pad"
              inputMode="decimal"
              placeholder="0"
              placeholderTextColor={colors.faint}
              accessibilityLabel="Amount in pesos"
              maxFontSizeMultiplier={1.2}
              style={[
                { fontFamily: font.black, fontSize: 52, color: colors.text, width: Math.min(250, Math.max(1, amount.length) * 33 + 14), textAlign: 'center', paddingVertical: 4, letterSpacing: -1.5 },
                webNoOutline,
              ]}
            />
          </View>
          <FieldError text={error} />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
            {[10, 20, 50, 100].map((n) => (
              <PressableScale
                key={n}
                label={`Add ${n} pesos`}
                onPress={() => {
                  tap();
                  setAmount(cleanAmount(String(value + n)));
                }}
                innerStyle={{ backgroundColor: colors.primaryLight, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' }}
              >
                <Txt w="bold" size={13} color={colors.accentText}>
                  +{n}
                </Txt>
              </PressableScale>
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Label>Category</Label>
          <CategoryGrid value={category} onChange={setCategory} />
        </View>

        <Field label="Note (optional)" placeholder="e.g. Lunch – carinderia" value={note} onChangeText={setNote} maxLength={60} returnKeyType="done" onSubmitEditing={save} />

        <View style={{ gap: 10 }}>
          <Label>Date</Label>
          <View accessibilityRole="radiogroup" accessibilityLabel="Date" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {DATES.map((l, i) => (
              <Chip key={l} label={l} selected={dayOffset === i} onPress={() => setDayOffset(i)} />
            ))}
          </View>
        </View>

        {/* Live preview of the effect on today's budget */}
        <View style={{ backgroundColor: afterLeft < 0 ? colors.dangerLight : colors.surface2, borderRadius: radius.md, padding: 14, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Txt size={12} color={colors.muted}>
              {counts > 0 ? 'After this expense' : 'Left to spend today'}
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              {afterLeft < 0 ? <Ionicons name="warning" size={14} color={colors.dangerText} /> : null}
              <Txt w="bold" size={15} tabular color={afterLeft < 0 ? colors.dangerText : colors.text}>
                {afterLeft < 0 ? `${peso(-afterLeft)} over budget` : `${peso(afterLeft)} left`}
              </Txt>
            </View>
          </View>
          <Progress label="Share of today's baon used" value={afterPct} color={afterPct > 1 ? colors.danger : afterPct > 0.8 ? colors.warning : colors.primary} track={colors.border} />
        </View>

        <Button label={value > 0 ? `Save ${peso(value)} · ${cat.label}` : 'Save expense'} icon="checkmark" onPress={save} />
      </Card>

      {/* Quick add */}
      <View style={{ gap: 10 }}>
        <SectionTitle title="Quick add" right="Tap to log instantly" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 4, paddingBottom: 6 }}>
          {quick.map((q) => {
            const c = categoryOf(q.category);
            return (
              <PressableScale
                key={q.note + q.category}
                label={`Quick add ${q.note}, ${peso(q.amount)}`}
                onPress={() => log(q.amount, q.category, q.note, 0)}
                innerStyle={[ui.card, { padding: 14, width: 148, gap: 10 }]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <IconTile icon={c.icon} color={c.color} size={36} />
                  <Ionicons name="add-circle" size={22} color={colors.primary} />
                </View>
                <View>
                  <Txt w="bold" size={13} numberOfLines={1}>
                    {q.note}
                  </Txt>
                  <Txt w="medium" size={13} color={colors.muted} style={{ marginTop: 2 }}>
                    {peso(q.amount)}
                  </Txt>
                </View>
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>

      <Card>
        <SectionTitle title="Today's log" right={`${s.todays.length} expense${s.todays.length === 1 ? '' : 's'} · ${peso(s.spentToday)}`} />
        {s.todays.length === 0 ? (
          <Empty icon="today-outline" title="Nothing logged today" text="Your expenses for today will show up here." />
        ) : (
          <View style={{ marginTop: 6 }}>
            {s.todays.map((e, i) => (
              <ExpenseRow key={e.id} e={e} divider={i > 0} />
            ))}
          </View>
        )}
      </Card>
    </Screen>
  );
}
