import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../themeContext';
import { Button, Txt } from './ui';

function Fallback({ onRetry }: { onRetry: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12, backgroundColor: colors.bg }}>
      <Txt w="black" size={22} accessibilityRole="header">
        Something went wrong
      </Txt>
      <Txt color={colors.muted} style={{ textAlign: 'center', lineHeight: 21 }}>
        Your data is safe on this device. Try again, and if it keeps happening, restart the app.
      </Txt>
      <Button label="Try again" onPress={onRetry} style={{ alignSelf: 'stretch', marginTop: 8 }} />
    </View>
  );
}

/** If a screen crashes, show a friendly message with a retry instead of a blank app. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('BaonBuddy crashed:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <Fallback onRetry={() => this.setState({ failed: false })} />;
  }
}
