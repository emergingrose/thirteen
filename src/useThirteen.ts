import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useReducer, useState } from 'react';
import { AppState } from 'react-native';
import {
  burnByHand,
  burnOverdue,
  sealRitual,
  INTENTIONS,
  type Prefs,
  type Ritual,
} from './lib/ritual';

const STORAGE_KEY = 'thirteen';
const TICK_MS = 5000;

type State = { draft: string[]; prefs: Prefs; ritual: Ritual | null; now: number };

export type SavedState = Partial<Omit<State, 'now'>>;

type Action =
  | { type: 'tick' }
  | { type: 'write'; index: number; text: string }
  | { type: 'setPrefs'; prefs: Prefs }
  | { type: 'seal'; endsAt: number }
  | { type: 'burnByHand'; due: number }
  | { type: 'markSeen' }
  | { type: 'startOver' };

const emptyDraft = () => Array<string>(INTENTIONS).fill('');

const initialState = (): State => ({
  draft: emptyDraft(),
  prefs: { burnMode: 'hand' },
  ritual: null,
  now: Date.now(),
});

function reduce(state: State, action: Action, now: number): State {
  const { ritual } = state;
  switch (action.type) {
    case 'tick':
      return state;
    case 'write':
      return { ...state, draft: state.draft.map((text, i) => (i === action.index ? action.text : text)) };
    case 'setPrefs':
      return { ...state, prefs: action.prefs };
    case 'seal':
      return {
        ...state,
        draft: emptyDraft(),
        ritual: sealRitual(state.draft, action.endsAt, now),
      };
    case 'burnByHand':
      return ritual ? { ...state, ritual: burnByHand(ritual, action.due) } : state;
    case 'markSeen':
      return ritual ? { ...state, ritual: { ...ritual, unseen: 0 } } : state;
    case 'startOver':
      return { ...state, ritual: null };
  }
}

function reducer(state: State, action: Action & { now: number }): State {
  const next = reduce(state, action, action.now);
  const ritual = next.ritual && burnOverdue(next.ritual, next.prefs.burnMode, action.now);
  return { ...next, ritual, now: action.now };
}

async function loadSaved(): Promise<SavedState> {
  try {
    const saved = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? '{}');
    // Rituals saved by early builds call the intentions "slips".
    if (saved.ritual?.slips) {
      const { slips, ...ritual } = saved.ritual;
      saved.ritual = { ...ritual, intentions: slips };
    }
    return saved;
  } catch (error) {
    console.warn('Could not read the saved ritual', error);
    return {};
  }
}

/** Holds the whole app's state: loads it, saves it, and burns overdue intentions as time passes. */
export function useThirteen(saved: SavedState) {
  const [state, rawDispatch] = useReducer(reducer, saved, (loaded) =>
    reducer({ ...initialState(), ...loaded }, { type: 'tick', now: Date.now() }),
  );
  const dispatch = (action: Action) => rawDispatch({ ...action, now: Date.now() });

  const { draft, prefs, ritual } = state;
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ draft, prefs, ritual })).catch((error) =>
      console.warn('Could not save the ritual', error),
    );
  }, [draft, prefs, ritual]);

  useEffect(() => {
    const tick = () => rawDispatch({ type: 'tick', now: Date.now() });
    const interval = setInterval(tick, TICK_MS);
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') tick();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  return { state, dispatch };
}

export function useSavedState() {
  const [saved, setSaved] = useState<SavedState | null>(null);
  useEffect(() => {
    loadSaved().then(setSaved);
  }, []);
  return saved;
}
