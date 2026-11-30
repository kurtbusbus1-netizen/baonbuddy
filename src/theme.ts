import Ionicons from '@expo/vector-icons/Ionicons';
import { CategoryKey } from './types';

export type { CategoryKey } from './types';
export type IconName = keyof typeof Ionicons.glyphMap;

/* ---------- theme options ---------- */

/** What a fresh install starts with: black background with rose accents. */
export const DEFAULT_MODE = 'dark' as const;
export const DEFAULT_ACCENT = 'rose' as const;

export type ThemeMode = 'system' | 'light' | 'dark';
export type AccentKey = 'emerald' | 'ocean' | 'grape' | 'sunset' | 'rose';
type Grad = readonly [string, string, ...string[]];

type Accent = {
  key: AccentKey;
  label: string;
  /** Main brand color. */
  primary: string;
  /** Darker shade: readable as text on light backgrounds. */
  deep: string;
  /** Brighter shade: readable on dark backgrounds. */
  bright: string;
  /** Pale tint for soft backgrounds in light mode / deep tint in dark mode. */
  tintLight: string;
  tintDark: string;
  /** Unselected chart bars. */
  barLight: string;
  barDark: string;
  hero: Grad;
  button: Grad;
  welcome: Grad;
};

export const ACCENTS: Accent[] = [
  {
    key: 'rose',
    label: 'Rose',
    primary: '#D6336C',
    deep: '#A8214F',
    bright: '#FF9DBF',
    tintLight: '#FCE8EF',
    tintDark: '#42142A',
    barLight: '#F7CBDA',
    barDark: '#66203F',
    hero: ['#4A0F26', '#A8214F', '#E0507F'],
    button: ['#C02A5F', '#A01F4D'],
    welcome: ['#2E0917', '#6B1533', '#A8214F'],
  },
  {
    key: 'emerald',
    label: 'Emerald',
    primary: '#0F9D74',
    deep: '#0B7A5A',
    bright: '#3DD6A3',
    tintLight: '#E6F6F0',
    tintDark: '#12332A',
    barLight: '#CDEBE0',
    barDark: '#1E4A3D',
    hero: ['#0B3B31', '#0F7D5E', '#17A67E'],
    button: ['#0D8563', '#0A6F52'],
    welcome: ['#082621', '#0F3D33', '#0F6F55'],
  },
  {
    key: 'ocean',
    label: 'Ocean',
    primary: '#2F6FED',
    deep: '#1E55C7',
    bright: '#8DB8FF',
    tintLight: '#E8F0FE',
    tintDark: '#16264A',
    barLight: '#CFE0FB',
    barDark: '#243C6E',
    hero: ['#0E2350', '#1E4FB8', '#3B7BF2'],
    button: ['#2A63D6', '#1E4FB5'],
    welcome: ['#091734', '#11306E', '#1E4FB8'],
  },
  {
    key: 'grape',
    label: 'Grape',
    primary: '#7C4DDB',
    deep: '#5E35B8',
    bright: '#BDA5FF',
    tintLight: '#F0EAFB',
    tintDark: '#261A45',
    barLight: '#DDD0F7',
    barDark: '#3A2A66',
    hero: ['#24124D', '#5A34B0', '#8358E0'],
    button: ['#6D42C8', '#5631A8'],
    welcome: ['#170B33', '#33196E', '#5A34B0'],
  },
  {
    key: 'sunset',
    label: 'Sunset',
    primary: '#E2622B',
    deep: '#B0441A',
    bright: '#FFB08A',
    tintLight: '#FDEEE6',
    tintDark: '#40200F',
    barLight: '#F9D5C3',
    barDark: '#633019',
    hero: ['#4A1B0A', '#B5481C', '#EE7A3F'],
    button: ['#BC4C1B', '#9F3D14'],
    welcome: ['#2E1006', '#6E2A10', '#B5481C'],
  },
];

/* ---------- palette ---------- */

/** '#RRGGBB' + opacity -> 'rgba(...)'. Used for see-through tints on glass. */
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const lightBase = {
  /** Plain page background: near-white in light mode, dark grey in dark mode. */
  bg: '#F4F4F7',
  /** Card fill: a faint tint of the opposite color, so cards lift off the plain background. */
  card: 'rgba(255,255,255,0.8)',
  /** Glass cards are filled top-to-bottom with these two, so they look lit from above. */
  cardTop: 'rgba(255,255,255,0.96)',
  cardBottom: 'rgba(255,255,255,0.62)',
  /** Solid surface for bottom sheets and other things that must not be see-through. */
  sheet: '#FFFFFF',
  /** Subtle fill for inputs and inset areas inside cards. */
  surface2: 'rgba(17,17,20,0.05)',
  /** Thin edge around cards and pills. */
  edge: 'rgba(17,17,20,0.09)',
  /** Floating tab bar: mostly opaque so labels stay readable over scrolling content. */
  barFill: 'rgba(255,255,255,0.8)',
  text: '#111114',
  muted: '#575B62',
  faint: '#8B8F96',
  border: 'rgba(17,17,20,0.12)',
  track: 'rgba(17,17,20,0.09)',
  divider: 'rgba(17,17,20,0.07)',
  danger: '#E5484D',
  /** Button background (white text on top). */
  dangerDark: '#C5303A',
  /** Red text. */
  dangerText: '#C5303A',
  dangerLight: 'rgba(229,72,77,0.11)',
  dangerBar: 'rgba(229,72,77,0.32)',
  warning: '#F2A93B',
  /** Always white: text and icons on colored backgrounds. */
  white: '#FFFFFF',
  chipOn: '#111114',
  chipOnText: '#FFFFFF',
  toastBg: '#111114',
  tipBg: 'rgba(242,169,59,0.16)',
  tipIconBg: 'rgba(242,169,59,0.3)',
  tipIcon: '#B56A00',
  tipTitle: '#6E4203',
  tipText: '#7A4E0C',
  shadowOpacity: 0,
};

const darkBase: typeof lightBase = {
  /** Near-black base; the theme-colored glow sits on top of it. */
  bg: '#0A0B0E',
  card: 'rgba(255,255,255,0.07)',
  cardTop: 'rgba(255,255,255,0.12)',
  cardBottom: 'rgba(255,255,255,0.035)',
  sheet: '#1C1D22',
  surface2: 'rgba(255,255,255,0.07)',
  edge: 'rgba(255,255,255,0.16)',
  barFill: 'rgba(30,31,36,0.62)',
  text: '#F5F5F7',
  muted: '#A9ADB3',
  faint: '#74787F',
  border: 'rgba(255,255,255,0.15)',
  track: 'rgba(255,255,255,0.12)',
  divider: 'rgba(255,255,255,0.08)',
  danger: '#F0666A',
  dangerDark: '#C5303A',
  dangerText: '#FF9A9E',
  dangerLight: 'rgba(240,102,106,0.16)',
  dangerBar: 'rgba(240,102,106,0.38)',
  warning: '#F2B84B',
  white: '#FFFFFF',
  chipOn: '#F5F5F7',
  chipOnText: '#000000',
  toastBg: '#2A2B31',
  tipBg: 'rgba(242,184,75,0.12)',
  tipIconBg: 'rgba(242,184,75,0.22)',
  tipIcon: '#F2B84B',
  tipTitle: '#F7D58A',
  tipText: '#DCC592',
  shadowOpacity: 0,
};

export type Palette = typeof lightBase & {
  primary: string;
  /** Accent-colored text and icons (links, selected tabs). */
  accentText: string;
  primaryLight: string;
  mint: string;
  barSoft: string;
};

export type Gradients = { hero: Grad; primary: Grad; primaryBtn: Grad; streak: Grad; welcome: Grad };
/** The soft colored glow behind every screen. */
export type Glow = { color: string; center: number; mid: number };
export type Theme = { dark: boolean; accent: AccentKey; colors: Palette; gradients: Gradients; glow: Glow };

export function makeTheme(dark: boolean, accentKey: AccentKey): Theme {
  const a = ACCENTS.find((x) => x.key === accentKey) ?? ACCENTS[0];
  const base = dark ? darkBase : lightBase;
  return {
    dark,
    accent: a.key,
    colors: {
      ...base,
      primary: a.primary,
      accentText: dark ? a.bright : a.deep,
      primaryLight: dark ? alpha(a.primary, 0.2) : alpha(a.primary, 0.12),
      mint: a.bright,
      barSoft: dark ? alpha(a.bright, 0.26) : alpha(a.primary, 0.24),
    },
    gradients: {
      hero: a.hero,
      primary: [a.primary, a.deep],
      primaryBtn: a.button,
      streak: ['#F5A53A', '#E0702B'],
      welcome: a.welcome,
    },
    // Follows the theme color: deep and rich on dark, a faint tint on light.
    glow: dark ? { color: a.hero[1], center: 0.62, mid: 0.28 } : { color: a.primary, center: 0.3, mid: 0.1 },
  };
}

/* ---------- constants that don't change with the theme ---------- */

export const font = {
  regular: 'PlusJakartaSans_500Medium',
  medium: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  black: 'PlusJakartaSans_800ExtraBold',
};

export const radius = { sm: 10, md: 16, lg: 26, xl: 30 };

export const shadow = {
  shadowColor: '#0C2B25',
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};

export const CATEGORIES: { key: CategoryKey; label: string; icon: IconName; color: string }[] = [
  { key: 'food', label: 'Food', icon: 'restaurant', color: '#F2913B' },
  { key: 'transport', label: 'Transport', icon: 'bus', color: '#3B82F6' },
  { key: 'school', label: 'School', icon: 'book', color: '#8B5CF6' },
  { key: 'load', label: 'Load', icon: 'phone-portrait', color: '#06AFC9' },
  { key: 'fun', label: 'Fun', icon: 'game-controller', color: '#EC4899' },
  { key: 'other', label: 'Other', icon: 'ellipsis-horizontal', color: '#64748B' },
];

export const categoryOf = (key: CategoryKey) => CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[5];
