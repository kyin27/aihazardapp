import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@app_settings_v1';

type Units = 'miles' | 'km';

export type AppSettings = {
  units: Units;
};

const defaultSettings: AppSettings = { units: 'miles' };

const SettingsContext = React.createContext<{
  settings: AppSettings;
  setUnits: (u: Units) => void;
} | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = React.useState<AppSettings>(defaultSettings);
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw) as AppSettings;
          setSettings({ ...defaultSettings, ...parsed });
        }
      } catch (e) {
        console.warn('Failed to load app settings', e);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  React.useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (e) {
        console.warn('Failed to persist app settings', e);
      }
    })();
  }, [settings]);

  const setUnits = (u: Units) => setSettings((s) => ({ ...s, units: u }));

  return <SettingsContext.Provider value={{ settings, setUnits }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = React.useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}

export default SettingsProvider;
