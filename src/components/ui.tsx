import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TextStyle,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { font, IconName, Palette, radius, shadow } from '../theme';
import { useTheme } from '../themeContext';
import { Backdrop } from './Backdrop';
import { GlassSurface } from './glassCore';
import { Gloss } from './Gloss';

/* ---------- accessibility + feedback helpers ---------- */

/** True when the user turned on "Reduce Motion" on their phone. Animations then jump straight to the end. */
let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled()
  .then((v) => (reduceMotion = v))
  .catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => (reduceMotion = v));
const dur = (ms: number) => (reduceMotion ? 0 : ms);
const nativeDriver = Platform.OS !== 'web';

/** Light vibration feedback on phones (does nothing on web). */
export const tap = (kind: 'light' | 'success' | 'warning' = 'light') => {
  if (Platform.OS === 'web') return;
  const p =
    kind === 'light'
      ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      : Haptics.notificationAsync(kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
  p.catch(() => {});
};

/** Hides the browser's default focus ring on web inputs (we draw our own). */
export const webNoOutline = (Platform.OS === 'web' ? { outlineStyle: 'none' } : null) as TextStyle | null;

/** Extends small controls so the touch area reaches a comfortable size. */
const SLOP = { top: 6, bottom: 6, left: 4, right: 4 };

/* ---------- text ---------- */

type Weight = keyof typeof font;

/** App text: brand font, and respects the phone's text-size setting (capped so layouts don't break). */
export function Txt({
  w = 'regular',
  size = 14,
  color,
  tabular,
  style,
  ...rest
}: TextProps & { w?: Weight; size?: number; color?: string; tabular?: boolean }) {
  const { colors } = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[{ fontFamily: font[w], fontSize: size, color: color ?? colors.text }, tabular && { fontVariant: ['tabular-nums'] }, style]}
    />
  );
}

export function Muted({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const { colors } = useTheme();
  return (
    <Txt color={colors.muted} size={13} style={style}>
      {children}
    </Txt>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Txt w="medium" size={12} color={colors.muted} style={styles.caps}>
      {children}
    </Txt>
  );
}

/* ---------- layout ---------- */

export function ScreenHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Txt w="black" size={24} accessibilityRole="header" style={{ letterSpacing: -0.5 }}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt color={colors.muted} size={13} style={{ marginTop: 3 }}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** Full-screen shell: the glowing background plus safe-area padding. Each screen has its own. */
export function ScreenShell({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.safe}>
      <Backdrop />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {children}
      </SafeAreaView>
    </View>
  );
}

export function Screen({ children, title, subtitle, right }: { children: React.ReactNode; title: string; subtitle?: string; right?: React.ReactNode }) {
  const styles = useStyles();
  return (
    <ScreenShell>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={title} subtitle={subtitle} right={right} />
        {children}
      </ScrollView>
    </ScreenShell>
  );
}

/** Glass-style card. */
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <GlassSurface style={style}>{children}</GlassSurface>;
}

export function SectionTitle({ title, right }: { title: string; right?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <Txt w="bold" size={16} accessibilityRole="header">
        {title}
      </Txt>
      {typeof right === 'string' ? (
        <Txt color={colors.muted} size={12}>
          {right}
        </Txt>
      ) : (
        right
      )}
    </View>
  );
}

/* ---------- buttons ---------- */

/** Pressable that gently shrinks while pressed. `style` = outer layout, `innerStyle` = the visible box. */
export function PressableScale({
  children,
  onPress,
  style,
  innerStyle,
  disabled,
  label,
  hint,
  selected,
  role = 'button',
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  label?: string;
  hint?: string;
  selected?: boolean;
  role?: 'button' | 'radio' | 'tab';
}) {
  const v = useState(() => new Animated.Value(1))[0];
  const to = (n: number) => {
    if (reduceMotion) return;
    Animated.spring(v, { toValue: n, useNativeDriver: nativeDriver, speed: 40, bounciness: 4 }).start();
  };
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityHint={hint}
      aria-disabled={!!disabled}
      aria-checked={role === 'radio' ? !!selected : undefined}
      aria-selected={role === 'radio' ? undefined : selected}
      onPress={onPress}
      onPressIn={() => to(0.96)}
      onPressOut={() => to(1)}
      disabled={disabled}
      hitSlop={SLOP}
      style={style}
    >
      <Animated.View style={[innerStyle, { transform: [{ scale: v }], opacity: disabled ? 0.45 : 1 }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  style,
  disabled,
  small,
  icon,
  a11yLabel,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'soft' | 'danger' | 'dangerSoft';
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  small?: boolean;
  icon?: IconName;
  a11yLabel?: string;
}) {
  const { colors, gradients } = useTheme();
  const styles = useStyles();
  const fg =
    variant === 'primary' || variant === 'danger' ? colors.white : variant === 'soft' ? colors.accentText : variant === 'dangerSoft' ? colors.dangerText : colors.text;
  const pad = small ? { paddingVertical: 11, paddingHorizontal: 16 } : { paddingVertical: 15, paddingHorizontal: 20 };
  const content = (
    <View style={[styles.btnRow, pad]}>
      {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={fg} /> : null}
      <Txt w="bold" size={small ? 13 : 15} color={fg} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
  const box: ViewStyle = { borderRadius: 999, overflow: 'hidden' };
  return (
    <PressableScale
      label={a11yLabel ?? label}
      onPress={() => {
        tap();
        onPress();
      }}
      disabled={disabled}
      style={style}
      innerStyle={[
        box,
        variant === 'outline' && { borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
        variant === 'soft' && { backgroundColor: colors.primaryLight },
        variant === 'dangerSoft' && { backgroundColor: colors.dangerLight },
        variant === 'danger' && { backgroundColor: colors.dangerDark },
        variant === 'primary' && styles.btnShadow,
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={gradients.primaryBtn} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{ borderRadius: box.borderRadius, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}>
          <Gloss strength="strong" />
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </PressableScale>
  );
}

/** One option in a single-choice group. */
export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress: () => void; icon?: IconName }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <PressableScale
      role="radio"
      label={label}
      selected={!!selected}
      onPress={() => {
        tap();
        onPress();
      }}
      innerStyle={[styles.chip, selected && { backgroundColor: colors.chipOn, borderColor: colors.chipOn }]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? colors.chipOnText : colors.muted} /> : null}
      <Txt w="medium" size={13} color={selected ? colors.chipOnText : colors.text}>
        {label}
      </Txt>
    </PressableScale>
  );
}

export function IconButton({ icon, onPress, label, color, size = 20 }: { icon: IconName; onPress: () => void; label: string; color?: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} hitSlop={12} accessibilityRole="button" accessibilityLabel={label} style={{ padding: 6 }}>
      <Ionicons name={icon} size={size} color={color ?? colors.muted} />
    </Pressable>
  );
}

/* ---------- inputs ---------- */

export function FieldError({ text }: { text?: string | null }) {
  const { colors } = useTheme();
  if (!text) return null;
  return (
    <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name="alert-circle" size={14} color={colors.dangerText} />
      <Txt w="medium" size={12} color={colors.dangerText} style={{ flex: 1 }}>
        {text}
      </Txt>
    </View>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string | null }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 7 }}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.faint}
        maxFontSizeMultiplier={1.3}
        {...props}
        onFocus={(e) => {
          setFocus(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          props.onBlur?.(e);
        }}
        style={[
          styles.input,
          webNoOutline,
          focus && { borderColor: colors.primary, backgroundColor: colors.card },
          !!error && { borderColor: colors.danger, backgroundColor: colors.dangerLight },
          props.style,
        ]}
      />
      <FieldError text={error} />
    </View>
  );
}

/* ---------- data display ---------- */

export function Progress({ value, color, height = 8, track, label }: { value: number; color?: string; height?: number; track?: string; label?: string }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value || 0));
  const a = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(a, { toValue: pct, duration: dur(500), useNativeDriver: false }).start();
  }, [pct, a]);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
      style={{ height, backgroundColor: track ?? colors.track, borderRadius: height, overflow: 'hidden' }}
    >
      <Animated.View style={{ width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), height, backgroundColor: color ?? colors.primary, borderRadius: height }} />
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Circular progress ring with anything in the middle. */
export function Ring({
  size,
  stroke = 8,
  value,
  color,
  track,
  children,
  label,
}: {
  size: number;
  stroke?: number;
  value: number;
  color?: string;
  track?: string;
  children?: React.ReactNode;
  label?: string;
}) {
  const { colors } = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value || 0));
  const a = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(a, { toValue: pct, duration: dur(700), useNativeDriver: false }).start();
  }, [pct, a]);
  return (
    <View
      accessible={!!label}
      accessibilityRole={label ? 'progressbar' : undefined}
      accessibilityLabel={label}
      accessibilityValue={label ? { min: 0, max: 100, now: Math.round(pct * 100) } : undefined}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track ?? colors.track} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color ?? colors.primary}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={a.interpolate({ inputRange: [0, 1], outputRange: [c, 0] })}
        />
      </Svg>
      {children}
    </View>
  );
}

export function IconTile({ icon, color, size = 42 }: { icon: IconName; color: string; size?: number }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: color + '1F', alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons name={icon} size={size * 0.46} color={color} />
    </View>
  );
}

export function Empty({ icon, title, text, children }: { icon: IconName; title: string; text: string; children?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 8, paddingVertical: 22 }}>
      <IconTile icon={icon} color={colors.primary} size={56} />
      <Txt w="bold" size={16} style={{ marginTop: 4 }}>
        {title}
      </Txt>
      <Muted style={{ textAlign: 'center', lineHeight: 19, maxWidth: 280 }}>{text}</Muted>
      {children}
    </View>
  );
}

/* ---------- overlays ---------- */

/** Bottom sheet modal. Scrolls when content is taller than the screen and moves above the keyboard. */
export function Sheet({ visible, onClose, children, title }: { visible: boolean; onClose: () => void; children: React.ReactNode; title: string }) {
  const styles = useStyles();
  const { height } = useWindowDimensions();
  return (
    <Modal visible={visible} transparent animationType={reduceMotion ? 'none' : 'fade'} onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close dialog" accessibilityRole="button" />
        <View accessibilityViewIsModal style={[styles.sheet, { maxHeight: height * 0.9 }]}>
          <View style={styles.handle} />
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Txt w="black" size={20} accessibilityRole="header" style={{ flex: 1, letterSpacing: -0.3 }}>
              {title}
            </Txt>
            <IconButton icon="close" onPress={onClose} label="Close" size={22} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingBottom: 8 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type ToastReq = { id: number; message: string; action?: { label: string; onPress: () => void } };
let pushToast: ((t: Omit<ToastReq, 'id'>) => void) | null = null;

/** Show a short message at the bottom of the screen, optionally with an action such as "Undo". */
export function showToast(message: string, action?: ToastReq['action']) {
  pushToast?.({ message, action });
}

export function ToastHost() {
  const { colors } = useTheme();
  const styles = useStyles();
  const [req, setReq] = useState<ToastReq | null>(null);
  const [shown, setShown] = useState<ToastReq | null>(null);
  const a = useState(() => new Animated.Value(0))[0];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    pushToast = (t) => {
      const next = { ...t, id: Date.now() };
      setReq(next);
      setShown(next);
      AccessibilityInfo.announceForAccessibility(t.message);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setReq(null), t.action ? 5000 : 2400);
    };
    return () => {
      pushToast = null;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    Animated.timing(a, { toValue: req ? 1 : 0, duration: dur(180), useNativeDriver: nativeDriver }).start(({ finished }) => {
      if (finished && !req) setShown(null);
    });
  }, [req, a]);

  if (!shown) return null;
  return (
    <View pointerEvents="box-none" style={styles.toastWrap}>
      <Animated.View
        accessibilityLiveRegion="polite"
        style={[styles.toast, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}
      >
        <Ionicons name="checkmark-circle" size={18} color={colors.mint} />
        <Txt w="medium" color={colors.white} style={{ flexShrink: 1 }}>
          {shown.message}
        </Txt>
        {shown.action ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={shown.action.label}
            hitSlop={12}
            onPress={() => {
              shown.action?.onPress();
              setReq(null);
            }}
            style={{ marginLeft: 6, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' }}
          >
            <Txt w="bold" color={colors.mint}>
              {shown.action.label}
            </Txt>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 18, paddingBottom: 130, gap: 16, width: '100%', maxWidth: 720, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 2, marginTop: 4 },
  caps: { textTransform: 'uppercase', letterSpacing: 0.6 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, borderWidth: 1, borderColor: colors.edge },
  btnRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 20 },
  btnShadow: { shadowColor: colors.primary, shadowOpacity: 0.45, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 40,
  },
  input: {
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 48,
    fontSize: 15,
    fontFamily: font.medium,
    color: colors.text,
    backgroundColor: colors.surface2,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(8,24,20,0.55)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.sheet,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: 22,
    paddingTop: 10,
    paddingBottom: 26,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  handle: { width: 40, height: 4, borderRadius: 4, backgroundColor: colors.border, alignSelf: 'center', marginBottom: 8 },
  toastWrap: { position: 'absolute', left: 16, right: 16, bottom: 112, alignItems: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.toastBg, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, maxWidth: 480, borderWidth: 1, borderColor: colors.edge, ...shadow, shadowOpacity: 0.3 },
});

/** Shared styles for the current theme. */
export function useStyles() {
  const { colors } = useTheme();
  return useMemo(() => makeStyles(colors), [colors]);
}
