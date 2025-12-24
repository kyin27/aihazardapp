import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { v4 as uuidv4 } from 'uuid';
import { saveTrip } from '../utils/tripStorage';
import { Feather } from '@expo/vector-icons';
import { tokens } from '../theme';
import { useTheme } from '../context/ThemeContext';

type Props = any;

export default function Home({ navigation }: Props) {
  const { theme } = useTheme();
  const [isTripActive, setIsTripActive] = useState(false);
  const [tripTime, setTripTime] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTripActive) {
      interval = setInterval(() => setTripTime((t) => t + 1), 1000);
    }
    return () => interval && clearInterval(interval);
  }, [isTripActive]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startStop = async () => {
    if (isTripActive) {
      // Ending trip — save it
      setIsTripActive(false);
      const duration = tripTime;
      setTripTime(0);
      if (duration > 0) {
        const trip = {
          id: uuidv4(),
          date: new Date().toISOString(),
          durationSec: duration,
          distanceKm: 0,
          hazards: [],
        } as any;
        try {
          await saveTrip(trip);
          Alert.alert('Trip saved', 'Your trip has been saved to History.');
        } catch (e) {
          console.warn('Failed to save trip', e);
          Alert.alert('Save failed', 'Unable to save trip.');
        }
      }
    } else {
      setIsTripActive(true);
    }
  };

  const blueFrom = tokens(theme).primaryFrom;
  const blueTo = tokens(theme).primaryTo;
  const redFrom = '#dc2626';
  const redTo = '#b91c1c';

  return (
    <View style={[styles.container, { backgroundColor: tokens(theme).background }]}>
      <View style={[styles.header, { backgroundColor: tokens(theme).primaryFrom }]}>
        <Text style={[styles.headerTitle, { color: '#fff' }]}>AI Hazard Detection</Text>
      </View>

      <View style={styles.content}>
        <View style={[styles.card, theme === 'Dark' ? styles.cardDark : styles.cardLight]}>
          <View style={styles.iconWrap}>
            <Feather name="shield" size={56} color={theme === 'Dark' ? '#60A5FA' : '#1D4ED8'} />
          </View>
          <Text style={[styles.cardTitle, theme === 'Dark' ? styles.cardTitleDark : styles.cardTitleLight]}>{isTripActive ? 'Trip in Progress' : 'Ready to Monitor'}</Text>
          <Text style={[styles.cardSubtitle, theme === 'Dark' ? styles.cardSubtitleDark : null]}>
            {isTripActive ? 'AI is actively monitoring for hazards' : 'AI is ready to detect hazards and keep you safe'}
          </Text>
        </View>

        {isTripActive && (
          <View style={[styles.timerCard, theme === 'Dark' ? styles.cardDark : styles.timerLight]}>
            <Text style={[styles.timerLabel, theme === 'Dark' && styles.cardSubtitleDark]}>Trip Duration</Text>
            <Text style={[styles.timerValue, theme === 'Dark' ? styles.timerValueDark : styles.timerValueLight]}>{formatTime(tripTime)}</Text>
          </View>
        )}

        <TouchableOpacity onPress={startStop} style={styles.actionBtn} activeOpacity={0.9}>
          <View style={[styles.actionGradient, { backgroundColor: isTripActive ? redFrom : blueFrom }]}>
            <Feather name={isTripActive ? 'square' : 'play'} size={20} color="#fff" />
            <Text style={styles.actionText}>{isTripActive ? 'End Trip' : 'Start Trip'}</Text>
          </View>
        </TouchableOpacity>

        <View style={[styles.card, theme === 'Dark' ? styles.cardDark : styles.cardMuted]}>
          <View style={styles.rowCenter}>
            <Feather name="camera" size={18} color={isTripActive ? '#16A34A' : theme === 'Dark' ? '#6B7280' : '#6B7280'} />
            <Text style={[styles.smallText, theme === 'Dark' && styles.cardSubtitleDark, { marginLeft: 8 }]}>Detection Status</Text>
          </View>
          <Text style={[styles.statusText, isTripActive ? { color: '#16A34A' } : theme === 'Dark' ? styles.cardSubtitleDark : { color: '#6B7280' }]}>
            {isTripActive ? 'Active' : 'Inactive'}
          </Text>
        </View>

        <View style={[styles.infoCard, theme === 'Dark' ? styles.cardDark : null]}>
          <Text style={[styles.infoTitle, theme === 'Dark' && styles.cardTitleDark]}>How It Works</Text>
          <View style={styles.bulletRow}><Text style={[styles.bulletPoint, { color: tokens(theme).primaryFrom }]}>•</Text><Text style={[styles.infoText, theme === 'Dark' && styles.cardSubtitleDark]}>Camera continuously monitors your surroundings</Text></View>
          <View style={styles.bulletRow}><Text style={[styles.bulletPoint, { color: tokens(theme).primaryFrom }]}>•</Text><Text style={[styles.infoText, theme === 'Dark' && styles.cardSubtitleDark]}>AI detects potential hazards in real-time</Text></View>
          <View style={styles.bulletRow}><Text style={[styles.bulletPoint, { color: tokens(theme).primaryFrom }]}>•</Text><Text style={[styles.infoText, theme === 'Dark' && styles.cardSubtitleDark]}>Receive instant audio and vibration alerts</Text></View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  containerDark: { backgroundColor: '#0B1220' },
  header: { padding: 20 },
  headerTitle: { color: '#fff', fontSize: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  headerTitleDark: { color: '#fff' },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 12, padding: 16, alignItems: 'center' },
  cardLight: { backgroundColor: '#EFF6FF' },
  cardMuted: { backgroundColor: '#F3F4F6', borderWidth: 0 },
  cardDark: { backgroundColor: '#111827' },
  iconWrap: { marginBottom: 8 },
  cardTitle: { fontSize: 18, marginBottom: 6, fontFamily: 'Inter_600SemiBold' },
  cardTitleLight: { color: '#111827' },
  cardTitleDark: { color: '#fff' },
  cardSubtitle: { color: '#6B7280', textAlign: 'center' },
  cardSubtitleDark: { color: '#9CA3AF' },
  timerCard: { borderRadius: 12, padding: 16, alignItems: 'center' },
  timerLight: { backgroundColor: '#ECFDF5' },
  timerLabel: { fontSize: 12, color: '#6B7280' },
  timerValue: { fontSize: 32, fontFamily: 'Inter_700Bold' },
  timerValueLight: { color: '#111827' },
  timerValueDark: { color: '#fff' },
  actionBtn: { marginTop: 8 },
  actionGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 10, gap: 10 },
  actionText: { color: '#fff', fontSize: 18, marginLeft: 8, fontFamily: 'Inter_600SemiBold' },
  rowCenter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
  smallText: { fontSize: 14 },
  statusText: { fontSize: 20, marginTop: 8, fontFamily: 'Inter_600SemiBold' },
  infoCard: { marginTop: 6, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  infoTitle: { fontSize: 16, marginBottom: 8 },
  infoText: { color: '#6B7280' },
  bulletRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginBottom: 6 },
  bulletPoint: { color: '#1D4ED8', marginRight: 8 },
});
