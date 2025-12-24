import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { tokens } from '../theme';

const ONBOARDING_KEY = '@onboarding_seen_v1';

const slides = [
  {
    title: 'Welcome to AI Hazard Detection',
    body: 'Keeping you safe by detecting hazards while you drive. Use the Control tab to manage detection settings.',
  },
  {
    title: 'Start Monitoring',
    body: 'Tap "Start Trip" on the Home screen to begin active monitoring. Get audio alerts for hazards.',
  },
  {
    title: 'History & Settings',
    body: 'Review past trips in History and change detection behavior and voice control in Control (Settings).',
  },
];

export default function Onboarding({ onFinish }: { onFinish?: () => void }) {
  const [index, setIndex] = React.useState(0);
  const { theme } = useTheme();
  const navigation = useNavigation();

  const next = async () => {
    if (index < slides.length - 1) {
      setIndex(index + 1);
      return;
    }
    await AsyncStorage.setItem(ONBOARDING_KEY, '1');
    if (onFinish) {
      onFinish();
    } else if ((navigation as any).goBack) {
      (navigation as any).goBack();
    }
  };

  const skip = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, '1');
    if (onFinish) {
      onFinish();
    } else if ((navigation as any).goBack) {
      (navigation as any).goBack();
    }
  };

  const s = slides[index];
  return (
    <View style={[styles.container, { backgroundColor: tokens(theme).background }]}> 
      <View style={[styles.header, { backgroundColor: tokens(theme).primaryFrom }]}> 
        <Text style={[styles.headerTitle, { color: '#fff' }]}>{s.title}</Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.body, { color: tokens(theme).textPrimary }]}>{s.body}</Text>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {slides.map((_, i) => (
              <View key={i} style={[styles.dot, i === index ? { backgroundColor: tokens(theme).primaryFrom } : { backgroundColor: '#E5E7EB' }]} />
            ))}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity onPress={skip} style={styles.skip}>
              <Text style={{ color: tokens(theme).muted }}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={next} style={[styles.next, { backgroundColor: tokens(theme).primaryFrom }]}>
              <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>{index === slides.length - 1 ? 'Done' : 'Next'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20 },
  headerTitle: { fontSize: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  body: { fontSize: 16, textAlign: 'center', marginBottom: 24 },
  footer: { alignItems: 'center' },
  dots: { flexDirection: 'row', marginBottom: 16 },
  dot: { width: 10, height: 10, borderRadius: 5, marginHorizontal: 6 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  skip: { padding: 12 },
  next: { padding: 12, paddingHorizontal: 20, borderRadius: 8 },
});
