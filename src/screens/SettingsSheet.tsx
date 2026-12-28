import { Modal, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { HowItWorks } from '../components/HowItWorks';
import { Page } from '../components/Page';
import { PrefsForm } from '../components/PrefsForm';
import { StartOver } from '../components/StartOver';
import type { Prefs } from '../lib/ritual';

type Props = {
  visible: boolean;
  prefs: Prefs;
  inProgress: boolean;
  notificationsOff: boolean;
  onPrefs: (prefs: Prefs) => void;
  onTurnOnNotifications: () => void;
  onStartOver: () => void;
  onClose: () => void;
};

export function SettingsSheet({
  visible,
  prefs,
  inProgress,
  notificationsOff,
  onPrefs,
  onTurnOnNotifications,
  onStartOver,
  onClose,
}: Props) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
        <View className="flex-1 bg-peach">
          <Page footer={<Button label="Done" onPress={onClose} />}>
            <Text accessibilityRole="header" className="font-display text-4xl text-night">
              Settings
            </Text>
            {notificationsOff && (
              <View className="gap-3 rounded bg-paper p-5">
                <Text className="font-sans text-lg leading-6 text-night">
                  Notifications are off, so you won’t hear when an intention is ready or has burned.
                </Text>
                <Button label="Turn on notifications" onPress={onTurnOnNotifications} />
              </View>
            )}
            <PrefsForm prefs={prefs} onChange={onPrefs} />
            <Text className="font-display text-2xl text-night">How it works</Text>
            <HowItWorks />
            {inProgress && (
              <StartOver
                label="Start over"
                warning="This erases every intention that’s left, including the one you’d keep. It can’t be undone."
                confirmLabel="Erase my intentions"
                onConfirm={onStartOver}
              />
            )}
          </Page>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}
