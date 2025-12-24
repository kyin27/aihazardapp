import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Theme = 'Light' | 'Dark';

type ThemeContextValue = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  isReady: boolean;
};

const ThemeContext = createContext<ThemeContextValue>({ theme: 'Light', setTheme: () => {}, isReady: false });

const STORAGE_KEY = 'app_theme_v1';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('Light');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const v = await AsyncStorage.getItem(STORAGE_KEY);
        if (v === 'Dark' || v === 'Light') setThemeState(v);
      } catch (e) {
        // ignore
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  const setTheme = async (t: Theme) => {
    setThemeState(t);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, t);
    } catch (e) {
      // ignore
    }
  };

  return <ThemeContext.Provider value={{ theme, setTheme, isReady }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;
