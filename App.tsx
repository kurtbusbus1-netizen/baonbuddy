import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmHost } from './src/components/ConfirmHost';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { ExpenseEditorHost } from './src/components/ExpenseEditor';
import { GlassSurface } from './src/components/glassCore';
import { Gloss } from './src/components/Gloss';
import { PressableScale, tap, ToastHost, Txt } from './src/components/ui';
import ActivityScreen from './src/screens/ActivityScreen';
import AddExpenseScreen from './src/screens/AddExpenseScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { StoreProvider, useStore } from './src/store';
import { IconName } from './src/theme';
import { ThemeProvider, useTheme } from './src/themeContext';

const Tab = createBottomTabNavigator();

const TABS: Record<string, { label: string; icon: IconName; iconOn: IconName }> = {
  Dashboard: { label: 'Home', icon: 'home-outline', iconOn: 'home' },
  Goals: { label: 'Savings', icon: 'flag-outline', iconOn: 'flag' },
  Activity: { label: 'Activity', icon: 'receipt-outline', iconOn: 'receipt' },
  Settings: { label: 'Settings', icon: 'settings-outline', iconOn: 'settings' },
};

/** Floating tab bar with a raised "add" button in the middle. */
function TabBar({ state, navigation }: BottomTabBarProps) {
  const { colors, gradients } = useTheme();
  const insets = useSafeAreaInsets();
  // Hide the bar while typing so it never covers inputs or the keyboard.
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setTyping(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  if (typing) return null;
  return (
    <View accessibilityRole="tablist" pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 14), alignItems: 'center', paddingHorizontal: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 66, width: '100%', maxWidth: 480, paddingHorizontal: 8 }}>
        {/* The glass pill sits behind the buttons so the raised + button is not clipped by it. */}
        <GlassSurface blur rounded={33} padded={false} outerStyle={StyleSheet.absoluteFill} style={{ flex: 1 }} />
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const go = () => {
            tap();
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };
          if (route.name === 'Add') {
            return (
              <PressableScale key={route.key} onPress={go} label="Add expense" style={{ flex: 1, alignItems: 'center' }} innerStyle={{ marginTop: -26, borderRadius: 30, shadowColor: colors.primary, shadowOpacity: 0.6, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
                <LinearGradient
                  colors={gradients.primaryBtn}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' }}
                >
                  <Gloss strength="strong" />
                  <Ionicons name="add" size={30} color={colors.white} />
                </LinearGradient>
              </PressableScale>
            );
          }
          const t = TABS[route.name];
          return (
            <Pressable key={route.key} onPress={go} accessibilityRole="tab" accessibilityLabel={t.label} aria-selected={focused} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 52 }}>
              <Ionicons name={focused ? t.iconOn : t.icon} size={22} color={focused ? colors.accentText : colors.muted} />
              <Txt w={focused ? 'bold' : 'regular'} size={11} maxFontSizeMultiplier={1.1} color={focused ? colors.accentText : colors.muted}>
                {t.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Root() {
  const { colors, dark, ready } = useTheme();
  const navTheme = useMemo(() => {
    const base = dark ? DarkTheme : DefaultTheme;
    return { ...base, colors: { ...base.colors, background: colors.bg, card: colors.sheet, text: colors.text, border: colors.border, primary: colors.primary } };
  }, [dark, colors]);
  const { state } = useStore();
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    ...Ionicons.font,
  });
  if (!state.loaded || !ready || (!fontsLoaded && !fontError)) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!state.profile) return <WelcomeScreen />;
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Tab.Navigator tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Goals" component={GoalsScreen} />
        <Tab.Screen name="Add" component={AddExpenseScreen} />
        <Tab.Screen name="Activity" component={ActivityScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
      <StoreProvider>
        <ErrorBoundary>
          <Root />
          <ExpenseEditorHost />
          <ConfirmHost />
          <ToastHost />
        </ErrorBoundary>
      </StoreProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
