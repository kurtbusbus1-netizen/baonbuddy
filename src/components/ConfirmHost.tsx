import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '../themeContext';
import { Button, Sheet, Txt } from './ui';

type Req = { title: string; message: string; okLabel: string; resolve: (ok: boolean) => void };
let push: ((r: Req) => void) | null = null;

/** Promise-based confirm dialog that looks the same on Android, iOS and web. */
export function askConfirm(title: string, message: string, okLabel = 'OK'): Promise<boolean> {
  return new Promise((resolve) => {
    if (!push) return resolve(true);
    push({ title, message, okLabel, resolve });
  });
}

export function ConfirmHost() {
  const { colors } = useTheme();
  const [req, setReq] = useState<Req | null>(null);
  useEffect(() => {
    push = setReq;
    return () => {
      push = null;
    };
  }, []);
  const done = (ok: boolean) => {
    req?.resolve(ok);
    setReq(null);
  };
  return (
    <Sheet visible={!!req} onClose={() => done(false)} title={req?.title ?? ''}>
      <Txt color={colors.muted} size={14} style={{ lineHeight: 21 }}>
        {req?.message}
      </Txt>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label="Cancel" variant="outline" onPress={() => done(false)} style={{ flex: 1 }} />
        <Button label={req?.okLabel ?? 'OK'} variant="danger" onPress={() => done(true)} style={{ flex: 1 }} />
      </View>
    </Sheet>
  );
}
