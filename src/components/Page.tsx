import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** A scrolling page with an optional footer that stays above the keyboard and home bar. */
export function Page({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1" style={{ paddingTop: top + 48 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="w-full max-w-[480px] grow gap-6 self-center px-6 pb-8 pt-2"
      >
        {children}
      </ScrollView>
      {footer && (
        <View
          className="w-full max-w-[480px] gap-3 self-center px-6 pt-3"
          style={{ paddingBottom: bottom + 16 }}
        >
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
