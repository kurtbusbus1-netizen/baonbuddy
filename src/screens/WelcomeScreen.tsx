import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, Field, Txt } from '../components/ui';
import { useStore } from '../store';
import { IconName, radius } from '../theme';
import { useTheme } from '../themeContext';
import { Backdrop } from '../components/Backdrop';
import { amountError, cleanAmount, parseAmount } from '../utils';

const PRESETS = [100, 150, 200, 250, 300, 500];
const FEATURES: [IconName, string][] = [
  ['flash', 'Log an expense in seconds'],
  ['bar-chart', 'See where every peso goes'],
  ['flag', 'Reach your savings goals'],
];

export default function WelcomeScreen() {
  const { colors, gradients } = useTheme();
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const [baon, setBaon] = useState('250');
  const amount = parseAmount(baon);

  const start = (withSample: boolean) => {
    dispatch({ type: 'setProfile', name: name.trim() || 'Buddy', dailyBaon: amount });
    if (withSample) dispatch({ type: 'loadSample' });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Backdrop />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 22, gap: 22, flexGrow: 1, justifyContent: 'center', maxWidth: 520, width: '100%', alignSelf: 'center' }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <LinearGradient colors={gradients.primary} style={{ width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
              <Txt w="black" size={21} color={colors.white}>
                ₱
              </Txt>
            </LinearGradient>
            <Txt w="black" size={21} style={{ letterSpacing: -0.3 }}>
              BaonBuddy
            </Txt>
          </View>

          <View style={{ gap: 14 }}>
            <Txt w="black" size={38} style={{ lineHeight: 44, letterSpacing: -1.2 }}>
              Track your <Txt w="black" size={38} color={colors.accentText}>baon</Txt>.{'\n'}Save smarter.{'\n'}Stress less.
            </Txt>
            <View style={{ gap: 10 }}>
              {FEATURES.map(([icon, text]) => (
                <View key={text} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={icon} size={14} color={colors.accentText} />
                  </View>
                  <Txt size={14} color={colors.muted}>
                    {text}
                  </Txt>
                </View>
              ))}
            </View>
          </View>

          <View style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.edge, borderRadius: radius.xl, padding: 20, gap: 16 }}>
            <Field label="What should we call you?" placeholder="e.g. Kurt" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="given-name" maxLength={24} returnKeyType="next" />
            <Field label="Daily baon (₱)" keyboardType="decimal-pad" inputMode="decimal" value={baon} onChangeText={(t) => setBaon(cleanAmount(t))} error={baon !== '' ? amountError(amount) : null} />
            <View accessibilityRole="radiogroup" accessibilityLabel="Common amounts" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {PRESETS.map((p) => (
                <Chip key={p} label={`₱${p}`} selected={amount === p} onPress={() => setBaon(String(p))} />
              ))}
            </View>
            <Button label="Start tracking" icon="arrow-forward" onPress={() => start(false)} disabled={!!amountError(amount)} />
            <Button label="Try with sample data" variant="outline" onPress={() => start(true)} disabled={!!amountError(amount)} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Ionicons name="lock-closed" size={12} color={colors.muted} />
              <Txt size={12} color={colors.muted}>
                Your data stays on this device. No account needed.
              </Txt>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
