import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type Preferences = { compactRows: boolean; notificationsEnabled: boolean };
type PreferencesContextValue = { preferences: Preferences; ready: boolean; updatePreferences: (changes: Partial<Preferences>) => Promise<void> };
const KEY = 'ping:preferences:v1';
const defaults: Preferences = { compactRows: false, notificationsEnabled: true };
const Context = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: PropsWithChildren) {
  const [preferences, setPreferences] = useState(defaults);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((raw) => {
      if (raw) setPreferences({ ...defaults, ...JSON.parse(raw) as Partial<Preferences> });
    }).catch(() => undefined).finally(() => setReady(true));
  }, []);

  const updatePreferences = useCallback(async (changes: Partial<Preferences>) => {
    const next = { ...preferences, ...changes };
    setPreferences(next);
    try { await AsyncStorage.setItem(KEY, JSON.stringify(next)); } catch { /* keep the current session usable if storage is unavailable */ }
  }, [preferences]);

  const value = useMemo(() => ({ preferences, ready, updatePreferences }), [preferences, ready, updatePreferences]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider');
  return value;
}
