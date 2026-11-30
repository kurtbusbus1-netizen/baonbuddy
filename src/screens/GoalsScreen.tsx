import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Card, Chip, Empty, Field, IconButton, Label, Muted, PressableScale, Ring, Screen, SectionTitle, Sheet, showToast, tap, Txt } from '../components/ui';
import { Goal, useStats, useStore } from '../store';
import { IconName, radius } from '../theme';
import { useTheme } from '../themeContext';
import { Gloss } from '../components/Gloss';
import { askConfirm as confirm } from '../components/ConfirmHost';
import { amountError, cleanAmount, MONTH_SHORT, parseAmount, peso } from '../utils';

const SOURCES: { label: string; icon: IconName; fromBaon: boolean }[] = [
  { label: "Today's baon", icon: 'wallet-outline', fromBaon: true },
  { label: 'Other money', icon: 'gift-outline', fromBaon: false },
];
const EMOJIS = ['📱', '💻', '🎓', '🎁', '👟', '🎧', '✈️', '🏍️', '🎮', '🐷'];

/** Daily amount needed to save `remaining` by `date`. */
function perDay(remaining: number, date: Date) {
  const days = Math.max(1, Math.ceil((date.getTime() - Date.now()) / 86400000));
  return Math.ceil(remaining / days);
}

function goalHint(g: Goal) {
  const remaining = g.target - g.saved;
  if (remaining <= 0) return 'Goal reached — congrats!';
  return `Save ${peso(perDay(remaining, new Date(g.targetDate)))}/day to hit your target`;
}

export default function GoalsScreen() {
  const { colors, gradients } = useTheme();
  const GOAL_COLORS = [colors.primary, '#F2913B', '#3B82F6', '#8B5CF6', '#EC4899'];
  const { state, dispatch } = useStore();
  const s = useStats();

  const [addFor, setAddFor] = useState<Goal | null>(null);
  const [addAmt, setAddAmt] = useState('50');
  const [newOpen, setNewOpen] = useState(false);
  const [gName, setGName] = useState('');
  const [gEmoji, setGEmoji] = useState('📱');
  const [gTarget, setGTarget] = useState('');
  const [gMonths, setGMonths] = useState(6);
  const [badgesOpen, setBadgesOpen] = useState(false);
  const [gTried, setGTried] = useState(false);
  const [addTried, setAddTried] = useState(false);
  const [fromBaon, setFromBaon] = useState(true);

  const monthly = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const total = state.savings
        .filter((x) => {
          const t = new Date(x.date);
          return t.getFullYear() === d.getFullYear() && t.getMonth() === d.getMonth();
        })
        .reduce((a, b) => a + b.amount, 0);
      return { label: MONTH_SHORT[d.getMonth()], total };
    });
  }, [state.savings]);
  const maxMonth = Math.max(1, ...monthly.map((m) => m.total));

  const badges: { icon: IconName; l: string; on: boolean }[] = [
    { icon: 'leaf', l: 'First save', on: state.savings.length > 0 },
    { icon: 'flame', l: '7-day streak', on: s.streak >= 7 },
    { icon: 'receipt', l: '50 expenses', on: state.expenses.length >= 50 },
    { icon: 'cash', l: '₱1,000 saved', on: s.totalSaved >= 1000 },
    { icon: 'flag', l: 'Goal reached', on: state.goals.some((g) => g.saved >= g.target) },
    { icon: 'diamond', l: '₱10,000 saved', on: s.totalSaved >= 10000 },
  ];
  const unlocked = badges.filter((b) => b.on).length;

  const target = parseAmount(gTarget);
  const targetDate = new Date(new Date().getFullYear(), new Date().getMonth() + gMonths, 1);
  const perDayNew = target > 0 ? perDay(target, targetDate) : 0;
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const baonAfter = s.left - parseAmount(addAmt);

  const createGoal = () => {
    setGTried(true);
    if (!gName.trim() || amountError(target)) return tap('warning');
    dispatch({ type: 'addGoal', goal: { name: gName.trim(), emoji: gEmoji, target, targetDate: targetDate.toISOString() } });
    setNewOpen(false);
    setGName('');
    setGTarget('');
    setGTried(false);
    tap('success');
    showToast('Goal created!');
  };

  const confirmAdd = () => {
    const a = parseAmount(addAmt);
    setAddTried(true);
    if (!addFor || amountError(a)) return tap('warning');
    const savedToday = s.savedToday;
    dispatch({ type: 'addSavings', goalId: addFor.id, amount: a, fromBaon });
    setAddFor(null);
    tap('success');
    showToast(`${peso(a)} saved${fromBaon ? " from today's baon" : ''}${savedToday ? '' : ` · ${s.streak + 1}-day streak`}`);
  };

  const removeGoal = async (g: Goal) => {
    if (await confirm('Delete goal?', `${g.name} and its savings history will be removed.`, 'Delete')) {
      dispatch({ type: 'deleteGoal', id: g.id });
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen
        title="Savings goals"
        subtitle={`${state.goals.length} goal${state.goals.length === 1 ? '' : 's'} in progress`}
        right={<Button label="New goal" icon="add" small onPress={() => { setGTried(false); setNewOpen(true); }} />}
      >
        {/* Summary */}
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Ring size={76} stroke={8} value={totalTarget ? s.totalSaved / totalTarget : 0} label="Overall savings progress">
            <Txt w="black" size={16}>
              {totalTarget ? Math.round((s.totalSaved / totalTarget) * 100) : 0}%
            </Txt>
          </Ring>
          <View style={{ flex: 1 }}>
            <Muted>Total saved</Muted>
            <Txt w="black" size={28} style={{ letterSpacing: -0.8 }}>
              {peso(s.totalSaved)}
            </Txt>
            <Muted>of {peso(totalTarget)} across all goals</Muted>
          </View>
        </Card>

        {/* Streak */}
        <Pressable onPress={() => setBadgesOpen(true)} accessibilityRole="button" accessibilityLabel="View badges">
          <LinearGradient colors={gradients.streak} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.lg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, overflow: 'hidden' }}>
            <Gloss strength="strong" />
            <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="flame" size={24} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt w="black" size={16} color={colors.white}>
                {s.streak > 0 ? `${s.streak}-day saving streak` : 'Start a saving streak'}
              </Txt>
              <Txt size={12} color="rgba(255,255,255,0.9)" style={{ marginTop: 2 }}>
                {unlocked} of {badges.length} badges unlocked
              </Txt>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.white} />
          </LinearGradient>
        </Pressable>

        {state.goals.length === 0 && (
          <Card>
            <Empty icon="flag-outline" title="No goals yet" text="Set a target — a new phone, tuition, gifts — and watch your progress grow.">
              <Button label="Create your first goal" onPress={() => setNewOpen(true)} style={{ marginTop: 8 }} />
            </Empty>
          </Card>
        )}

        {state.goals.map((g, i) => {
          const color = GOAL_COLORS[i % GOAL_COLORS.length];
          const pct = g.saved / g.target;
          const d = new Date(g.targetDate);
          return (
            <Card key={g.id} style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Ring size={62} stroke={6} value={pct} color={color}>
                  <Text style={{ fontSize: 24 }}>{g.emoji}</Text>
                </Ring>
                <View style={{ flex: 1 }}>
                  <Txt w="bold" size={16} numberOfLines={1}>
                    {g.name}
                  </Txt>
                  <Txt size={12} color={colors.muted} style={{ marginTop: 2 }}>
                    Target {MONTH_SHORT[d.getMonth()]} {d.getFullYear()}
                  </Txt>
                </View>
                <View style={{ backgroundColor: color + '1F', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 }}>
                  <Txt w="bold" size={12} color={color}>
                    {Math.min(100, Math.round(pct * 100))}%
                  </Txt>
                </View>
                <IconButton icon="trash-outline" onPress={() => removeGoal(g)} label={`Delete goal ${g.name}`} size={18} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Txt w="black" size={22} style={{ letterSpacing: -0.5 }}>
                    {peso(g.saved)}
                    <Txt w="medium" size={13} color={colors.muted}>
                      {'  '}/ {peso(g.target)}
                    </Txt>
                  </Txt>
                  <Txt size={12} color={colors.muted} style={{ marginTop: 3 }}>
                    {goalHint(g)}
                  </Txt>
                </View>
                <Button
                  label="Add savings"
                  a11yLabel={`Add savings to ${g.name}`}
                  variant="soft"
                  small
                  icon="add"
                  onPress={() => {
                    setAddAmt('50');
                    setAddTried(false);
                    // Default to baon while there is some left today; otherwise assume other money.
                    setFromBaon(s.left > 0);
                    setAddFor(g);
                  }}
                />
              </View>
            </Card>
          );
        })}

        <Card style={{ gap: 14 }}>
          <SectionTitle title="Monthly savings" right={`${monthly[0].label} – ${monthly[5].label}`} />
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 140, gap: 10 }}>
            {monthly.map((m, i) => (
              <View key={m.label + i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                <Txt size={10} color={colors.muted}>
                  {m.total ? peso(m.total) : '—'}
                </Txt>
                <View style={{ width: '100%', height: Math.max(6, (m.total / maxMonth) * 96), borderRadius: 10, backgroundColor: i === 5 ? colors.primary : colors.barSoft }} />
                <Txt w={i === 5 ? 'bold' : 'regular'} size={11} color={i === 5 ? colors.primary : colors.muted}>
                  {m.label}
                </Txt>
              </View>
            ))}
          </View>
        </Card>
      </Screen>

      {/* Add savings */}
      <Sheet visible={!!addFor} onClose={() => setAddFor(null)} title={`Add to ${addFor?.name ?? ''}`}>
        <Muted>How much are you setting aside today?</Muted>
        <View accessibilityRole="radiogroup" accessibilityLabel="Quick amounts" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {['20', '50', '100', '200'].map((a) => (
            <Chip key={a} label={`₱${a}`} selected={addAmt === a} onPress={() => setAddAmt(a)} />
          ))}
        </View>
        <Field label="Amount (₱)" keyboardType="decimal-pad" inputMode="decimal" value={addAmt} onChangeText={(t) => setAddAmt(cleanAmount(t))} error={addTried ? amountError(parseAmount(addAmt)) : null} returnKeyType="done" onSubmitEditing={confirmAdd} />
        <View style={{ gap: 10 }}>
          <Label>Where is this money from?</Label>
          <View accessibilityRole="radiogroup" accessibilityLabel="Where is this money from?" style={{ flexDirection: 'row', gap: 10 }}>
            {SOURCES.map((src) => {
              const on = fromBaon === src.fromBaon;
              return (
                <PressableScale
                  key={src.label}
                  role="radio"
                  label={src.label}
                  selected={on}
                  onPress={() => {
                    tap();
                    setFromBaon(src.fromBaon);
                  }}
                  style={{ flex: 1 }}
                  innerStyle={{ gap: 6, padding: 12, borderRadius: radius.md, borderWidth: 1.5, borderColor: on ? colors.primary : 'transparent', backgroundColor: on ? colors.primaryLight : colors.surface2, minHeight: 84 }}
                >
                  <Ionicons name={src.icon} size={20} color={on ? colors.accentText : colors.muted} />
                  <Txt w="bold" size={13}>
                    {src.label}
                  </Txt>
                  <Txt size={11} color={colors.muted}>
                    {src.fromBaon ? (s.left >= 0 ? `${peso(s.left)} left today` : `${peso(-s.left)} over today`) : 'Gift, sideline, extra'}
                  </Txt>
                </PressableScale>
              );
            })}
          </View>
          {fromBaon ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: baonAfter < 0 ? colors.dangerLight : colors.surface2, borderRadius: 12, padding: 12 }}>
              <Ionicons name={baonAfter < 0 ? 'warning' : 'wallet-outline'} size={16} color={baonAfter < 0 ? colors.dangerText : colors.muted} />
              <Txt w="medium" size={13} color={baonAfter < 0 ? colors.dangerText : colors.text} style={{ flex: 1 }}>
                {baonAfter < 0 ? `This is ${peso(-baonAfter)} more than what's left of today's baon` : `Today's baon after this: ${peso(baonAfter)} left`}
              </Txt>
            </View>
          ) : (
            <Muted>Your daily baon stays the same.</Muted>
          )}
        </View>
        <Button label="Confirm savings" icon="checkmark" onPress={confirmAdd} />
      </Sheet>

      {/* New goal */}
      <Sheet visible={newOpen} onClose={() => setNewOpen(false)} title="Create a new goal">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {EMOJIS.map((e) => (
            <Pressable
              key={e}
              onPress={() => setGEmoji(e)}
              accessibilityRole="button"
              accessibilityLabel={`Icon ${e}`}
              aria-selected={gEmoji === e}
              style={{ width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: gEmoji === e ? colors.primary : 'transparent', backgroundColor: gEmoji === e ? colors.primaryLight : colors.surface2 }}
            >
              <Text style={{ fontSize: 20 }}>{e}</Text>
            </Pressable>
          ))}
        </View>
        <Field label="Goal name" placeholder="e.g. New laptop" value={gName} onChangeText={setGName} maxLength={40} error={gTried && !gName.trim() ? 'Give your goal a name' : null} />
        <Field label="Target amount (₱)" placeholder="5000" keyboardType="decimal-pad" inputMode="decimal" value={gTarget} onChangeText={(t) => setGTarget(cleanAmount(t))} error={gTried ? amountError(target) : null} />
        <View style={{ gap: 8 }}>
          <Txt w="medium" size={12} color={colors.muted} style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            Reach it in
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[1, 3, 6, 12].map((m) => (
              <Chip key={m} label={`${m} mo`} selected={gMonths === m} onPress={() => setGMonths(m)} />
            ))}
          </View>
        </View>
        {perDayNew > 0 && (
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.primaryLight, borderRadius: 12, padding: 12 }}>
            <Ionicons name="bulb" size={16} color={colors.accentText} />
            <Txt w="medium" size={13} color={colors.accentText} style={{ flex: 1 }}>
              About {peso(perDayNew)}/day until {MONTH_SHORT[targetDate.getMonth()]} {targetDate.getFullYear()}
            </Txt>
          </View>
        )}
        <Button label="Create goal" onPress={createGoal} />
      </Sheet>

      {/* Badges */}
      <Sheet visible={badgesOpen} onClose={() => setBadgesOpen(false)} title="Your badges">
        <Muted>
          {unlocked} of {badges.length} unlocked
        </Muted>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {badges.map((b) => (
            <View key={b.l} style={{ flexBasis: '30%', flexGrow: 1, alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: 16, backgroundColor: b.on ? colors.primaryLight : colors.surface2 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: b.on ? colors.primary : colors.border }}>
                <Ionicons name={b.on ? b.icon : 'lock-closed'} size={20} color={b.on ? colors.white : colors.faint} />
              </View>
              <Txt w="medium" size={11} color={b.on ? colors.text : colors.faint} style={{ textAlign: 'center' }}>
                {b.l}
              </Txt>
            </View>
          ))}
        </View>
      </Sheet>
    </View>
  );
}
