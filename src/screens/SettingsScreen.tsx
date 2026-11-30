import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Image, Linking, Pressable, View } from 'react-native';
import { Button, Card, Chip, Field, IconTile, Label, Screen, SectionTitle, showToast, tap, Txt } from '../components/ui';
import { useStats, useStore } from '../store';
import { ACCENTS, IconName, ThemeMode } from '../theme';
import { useTheme } from '../themeContext';
import { askConfirm as confirm } from '../components/ConfirmHost';
import { amountError, cleanAmount, parseAmount, peso } from '../utils';

const DEVELOPER = { name: 'Jomer N. Busbus Jr.', email: 'kurtbusbus1@gmail.com' };
const MODES: { key: ThemeMode; label: string; icon: IconName }[] = [
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const { colors, gradients, mode, accent, setMode, setAccent } = useTheme();
  const { state, dispatch } = useStore();
  const s = useStats();
  const [tried, setTried] = useState(false);
  const [name, setName] = useState(state.profile?.name ?? '');
  const [baon, setBaon] = useState(String(state.profile?.dailyBaon ?? ''));

  const save = () => {
    const b = parseAmount(baon);
    setTried(true);
    if (amountError(b)) return;
    dispatch({ type: 'setProfile', name: name.trim() || 'Buddy', dailyBaon: b });
    setTried(false);
    showToast('Settings saved');
  };

  const reset = async () => {
    if (await confirm('Reset all data?', 'This deletes every expense, goal and setting on this device. This cannot be undone.', 'Reset')) {
      dispatch({ type: 'reset' });
    }
  };

  const row = (icon: IconName, color: string, title: string, sub: string, onPress: () => void, danger?: boolean) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 56 }}>
      <IconTile icon={icon} color={color} size={40} />
      <View style={{ flex: 1 }}>
        <Txt w="bold" color={danger ? colors.danger : colors.text}>
          {title}
        </Txt>
        <Txt size={12} color={colors.muted} style={{ marginTop: 1 }}>
          {sub}
        </Txt>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.faint} />
    </Pressable>
  );

  const stat = (label: string, value: string) => (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Txt w="black" size={18}>
        {value}
      </Txt>
      <Txt size={11} color={colors.muted} style={{ marginTop: 2 }}>
        {label}
      </Txt>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <Screen title="Settings" subtitle="Your profile and data">
        <Card style={{ alignItems: 'center', gap: 14 }}>
          <LinearGradient colors={gradients.primary} style={{ width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' }}>
            <Txt w="black" size={28} color={colors.white}>
              {(state.profile?.name ?? 'B').charAt(0).toUpperCase()}
            </Txt>
          </LinearGradient>
          <View style={{ alignItems: 'center' }}>
            <Txt w="black" size={20}>
              {state.profile?.name}
            </Txt>
            <Txt size={13} color={colors.muted} style={{ marginTop: 2 }}>
              {peso(state.profile?.dailyBaon ?? 0)} daily baon
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', alignSelf: 'stretch', backgroundColor: colors.surface2, borderRadius: 14, paddingVertical: 12 }}>
            {stat('Expenses', String(state.expenses.length))}
            {stat('Goals', String(state.goals.length))}
            {stat('Streak', `${s.streak}d`)}
          </View>
        </Card>

        <Card style={{ gap: 14 }}>
          <SectionTitle title="Profile" />
          <Field label="Name" value={name} onChangeText={setName} maxLength={24} autoCapitalize="words" autoComplete="given-name" />
          <Field label="Daily baon (₱)" keyboardType="decimal-pad" inputMode="decimal" value={baon} onChangeText={(t) => setBaon(cleanAmount(t))} error={tried ? amountError(parseAmount(baon)) : null} returnKeyType="done" onSubmitEditing={save} />
          <Button label="Save changes" onPress={save} />
        </Card>

        <Card style={{ gap: 14 }}>
          <SectionTitle title="Appearance" right={ACCENTS.find((a) => a.key === accent)?.label} />
          <View style={{ gap: 10 }}>
            <Label>Mode</Label>
            <View accessibilityRole="radiogroup" accessibilityLabel="Light or dark mode" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {MODES.map((m) => (
                <Chip key={m.key} label={m.label} icon={m.icon} selected={mode === m.key} onPress={() => setMode(m.key)} />
              ))}
            </View>
          </View>
          <View style={{ gap: 10 }}>
            <Label>Theme color</Label>
            <View accessibilityRole="radiogroup" accessibilityLabel="Theme color" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {ACCENTS.map((a) => {
                const on = accent === a.key;
                return (
                  <Pressable
                    key={a.key}
                    onPress={() => {
                      tap();
                      setAccent(a.key);
                    }}
                    accessibilityRole="radio"
                    accessibilityLabel={`${a.label} theme`}
                    aria-checked={on}
                    style={{ alignItems: 'center', gap: 6, minWidth: 52 }}
                  >
                    <View style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 2.5, borderColor: on ? a.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                      <LinearGradient colors={[a.hero[2], a.deep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }}>
                        {on ? <Ionicons name="checkmark" size={20} color={colors.white} /> : null}
                      </LinearGradient>
                    </View>
                    <Txt w={on ? 'bold' : 'regular'} size={11} color={on ? colors.text : colors.muted}>
                      {a.label}
                    </Txt>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Card>

        <Card style={{ gap: 4 }}>
          <SectionTitle title="Data" right="Stored on this device only" />
          {row('sparkles', colors.primary, 'Load sample data', 'Fill the app with example entries', () => {
            dispatch({ type: 'loadSample' });
            showToast('Sample data loaded');
          })}
          {row('trash', colors.danger, 'Reset all data', 'Delete everything and start over', reset, true)}
        </Card>

        <Card style={{ gap: 14 }}>
          <SectionTitle title="Developer" />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Image
              source={require('../../assets/developer.png')}
              accessibilityLabel={`Photo of ${DEVELOPER.name}`}
              style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 2.5, borderColor: colors.primary, backgroundColor: colors.surface2 }}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt w="bold" size={16}>
                {DEVELOPER.name}
              </Txt>
              <Txt size={12} color={colors.muted}>
                Developer of BaonBuddy
              </Txt>
              <Pressable
                onPress={() => Linking.openURL(`mailto:${DEVELOPER.email}`).catch(() => {})}
                accessibilityRole="link"
                accessibilityLabel={`Email ${DEVELOPER.email}`}
                hitSlop={10}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, paddingVertical: 4 }}
              >
                <Ionicons name="mail" size={14} color={colors.accentText} />
                <Txt w="medium" size={13} color={colors.accentText} selectable>
                  {DEVELOPER.email}
                </Txt>
              </Pressable>
            </View>
          </View>
        </Card>

        <Txt size={12} color={colors.muted} style={{ textAlign: 'center', marginTop: 4 }}>
          BaonBuddy v1.8.1 · Made for Filipino college students
        </Txt>
      </Screen>
    </View>
  );
}
