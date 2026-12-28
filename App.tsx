import './global.css';
import { AlegreyaSans_400Regular } from '@expo-google-fonts/alegreya-sans/400Regular';
import { AlegreyaSans_700Bold } from '@expo-google-fonts/alegreya-sans/700Bold';
import { Grenze_500Medium } from '@expo-google-fonts/grenze/500Medium';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sky } from './src/components/Sky';
import { INTENTIONS, type Prefs } from './src/lib/ritual';
import { DateScreen } from './src/screens/DateScreen';
import { IntroScreen } from './src/screens/IntroScreen';
import { KeeperScreen } from './src/screens/KeeperScreen';
import { RitualScreen } from './src/screens/RitualScreen';
import { SettingsSheet } from './src/screens/SettingsSheet';
import { WriteScreen } from './src/screens/WriteScreen';
import { useNotifications } from './src/useNotifications';
import { useSavedState, useThirteen, type SavedState } from './src/useThirteen';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    AlegreyaSans_400Regular,
    AlegreyaSans_700Bold,
    Grenze_500Medium,
  });
  const saved = useSavedState();

  return (
    <SafeAreaProvider>
      {saved && (fontsLoaded || fontError) ? (
        <Thirteen saved={saved} />
      ) : (
        <View className="flex-1 bg-night" />
      )}
    </SafeAreaProvider>
  );
}

type SetupStep = 'intro' | 'write' | 'date';
const PREVIOUS_STEP = { intro: null, write: 'intro', date: 'write' } as const;

function Thirteen({ saved }: { saved: SavedState }) {
  const { state, dispatch } = useThirteen(saved);
  const { draft, prefs, ritual, now } = state;
  const notifications = useNotifications(ritual, prefs.burnMode);
  const [step, setStep] = useState<SetupStep>('intro');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { top } = useSafeAreaInsets();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const previous = ritual ? null : PREVIOUS_STEP[step];
      if (previous) setStep(previous);
      return previous !== null;
    });
    return () => subscription.remove();
  }, [ritual, step]);

  const setPrefs = (next: Prefs) => dispatch({ type: 'setPrefs', prefs: next });

  const seal = async (endsAt: number) => {
    await notifications.ask();
    dispatch({ type: 'seal', endsAt });
  };

  const startOver = () => {
    dispatch({ type: 'startOver' });
    setStep('intro');
    setSettingsOpen(false);
  };

  const isOver = ritual !== null && ritual.times.length === 0 && ritual.unseen === 0;
  const burned = ritual ? INTENTIONS - ritual.intentions.length : 0;

  const screen = () => {
    if (ritual && isOver) return <KeeperScreen intention={ritual.intentions[0]} onStartOver={startOver} />;
    if (ritual) {
      return (
        <RitualScreen
          ritual={ritual}
          burnMode={prefs.burnMode}
          now={now}
          onBurn={(due) => dispatch({ type: 'burnByHand', due })}
          onSeen={() => dispatch({ type: 'markSeen' })}
        />
      );
    }
    switch (step) {
      case 'intro':
        return <IntroScreen onNext={() => setStep('write')} />;
      case 'write':
        return (
          <WriteScreen
            draft={draft}
            onWrite={(index, text) => dispatch({ type: 'write', index, text })}
            onNext={() => setStep('date')}
            onBack={() => setStep('intro')}
          />
        );
      case 'date':
        return (
          <DateScreen
            now={now}
            prefs={prefs}
            onPrefs={setPrefs}
            onSeal={seal}
            onBack={() => setStep('write')}
          />
        );
    }
  };

  return (
    <Sky burned={burned} sunrise={isOver}>
      <StatusBar style={isOver ? 'dark' : 'light'} />
      {screen()}
      <Pressable
        accessibilityRole="button"
        onPress={() => setSettingsOpen(true)}
        className="absolute right-3 min-h-[44px] justify-center px-3 active:opacity-70"
        style={{ top: top + 4 }}
      >
        <Text className={`font-bold text-lg ${isOver ? 'text-night' : 'text-moon'}`}>Settings</Text>
      </Pressable>
      <SettingsSheet
        visible={settingsOpen}
        prefs={prefs}
        inProgress={ritual !== null && !isOver}
        notificationsOff={notifications.allowed === false}
        onPrefs={setPrefs}
        onTurnOnNotifications={notifications.askOrOpenSettings}
        onStartOver={startOver}
        onClose={() => setSettingsOpen(false)}
      />
    </Sky>
  );
}
