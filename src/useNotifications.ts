import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { askForNotifications, notificationsAllowed, syncNotifications } from './lib/notifications';
import type { BurnMode, Ritual } from './lib/ritual';

/** Keeps the phone's scheduled notifications matching the ritual. */
export function useNotifications(ritual: Ritual | null, burnMode: BurnMode) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const refresh = () => notificationsAllowed().then(setAllowed);
    refresh();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') refresh();
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (allowed) syncNotifications(ritual, burnMode);
  }, [allowed, ritual, burnMode]);

  const ask = async () => {
    const { granted, canAskAgain } = await askForNotifications();
    setAllowed(granted);
    return granted || canAskAgain;
  };

  const askOrOpenSettings = async () => {
    if (!(await ask())) Linking.openSettings();
  };

  return { allowed, ask, askOrOpenSettings };
}
