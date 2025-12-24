import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Share, Alert, ActivityIndicator, Platform } from 'react-native';
import BackToHomeHeader from '../components/BackToHomeHeader';
import { tokens } from '../theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { loadTripById, deleteTrip } from '../utils/tripStorage';
import { Feather } from '@expo/vector-icons';

type Props = NativeStackScreenProps<RootStackParamList, 'TripDetails'>;

export default function TripDetails({ route, navigation }: Props) {
  const tripId = route.params?.tripId;
  const { theme } = useTheme();
  const bg = tokens(theme).background;
  const { settings } = useSettings();

  const [trip, setTrip] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [debugDeleteState, setDebugDeleteState] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      if (!tripId) {
        setTrip(null);
        setLoading(false);
        return;
      }
      const t = await loadTripById(tripId);
      if (!mounted) return;
      setTrip(t ?? null);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [tripId]);

  const formatDuration = (s: number) => {
    const mm = Math.floor(s / 60).toString().padStart(2, '0');
    const ss = (s % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const onShare = async () => {
    const unit = settings.units;
    const distLabel = unit === 'km' ? `${trip.distanceKm.toFixed(1)} km` : `${(trip.distanceKm * 0.621371).toFixed(1)} mi`;
    const msg = `Trip: ${trip.title}\nDate: ${new Date(trip.date).toLocaleString()}\nDuration: ${formatDuration(trip.duration)}\nDistance: ${distLabel}\nHazards: ${trip.hazards.length}`;
    try {
      await Share.share({ message: msg });
    } catch (e) {
      console.warn('Share failed', e);
    }
  };

  const onDelete = async () => {
    console.log('TripDetails onDelete start', tripId);
    setDebugDeleteState?.('handler-start');
    try {
      const confirmMsg = 'Are you sure you want to delete this trip? This cannot be undone.';
      let shouldDelete = false;
      if (Platform.OS === 'web') {
        console.log('TripDetails calling confirm()');
        setDebugDeleteState?.('confirm-called');
        shouldDelete = confirm(confirmMsg);
        console.log('TripDetails confirm result', shouldDelete);
        setDebugDeleteState?.(shouldDelete ? 'confirmed' : 'cancelled');
      } else {
        await new Promise<void>((resolve) => {
          Alert.alert('Delete trip', confirmMsg, [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve() },
            { text: 'Delete', style: 'destructive', onPress: () => { shouldDelete = true; resolve(); } },
          ]);
        });
      }

      if (!shouldDelete) {
        console.log('TripDetails: user cancelled delete');
        return;
      }
      if (!tripId) return navigation.goBack();
      try {
        console.log('TripDetails: calling deleteTrip', tripId);
        setDebugDeleteState?.('deleting');
        await deleteTrip(tripId);
        console.log('TripDetails: deleteTrip succeeded', tripId);
        setDebugDeleteState?.('deleted');
        navigation.goBack();
      } catch (e) {
        console.warn('Failed to delete trip', e);
        setDebugDeleteState?.('delete-failed');
        if (Platform.OS === 'web') alert('Delete failed: Unable to delete trip.');
        else Alert.alert('Delete failed', 'Unable to delete trip.');
      }
    } catch (err) {
      console.warn('Delete flow failed', err);
      setDebugDeleteState?.('confirm-failed');
      if (Platform.OS === 'web') alert('Delete failed: Unable to show confirmation.');
      else Alert.alert('Delete failed', 'Unable to show confirmation.');
    }
  };

  const renderHazard = ({ item }: any) => {
    const severityColor = item.severity === 'high' ? '#DC2626' : item.severity === 'medium' ? '#F59E0B' : '#10B981';
    return (
      <View style={[styles.hazardRow, theme === 'Dark' && styles.hazardRowDark]}>
        <View style={[styles.severity, { backgroundColor: severityColor }]} />
        <View style={styles.hazardText}>
          <Text style={[styles.hazardTitle, { color: tokens(theme).textPrimary }]}>{item.type} • {item.time}</Text>
          <Text style={[styles.hazardDesc, { color: tokens(theme).textSecondary }]}>{item.description}</Text>
        </View>
      </View>
    );
  };

  if (loading)
    return (
      <View style={[styles.container, { backgroundColor: bg }]}> 
        <BackToHomeHeader />
        <View style={[styles.headerWrap, { backgroundColor: tokens(theme).primaryFrom }]}> 
          <Text style={[styles.headerTitle, { color: '#fff' }]}>Trip Details</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" />
        </View>
      </View>
    );

  if (!trip)
    return (
      <View style={[styles.container, { backgroundColor: bg }]}> 
        <BackToHomeHeader />
        <View style={[styles.headerWrap, { backgroundColor: tokens(theme).primaryFrom }]}> 
          <Text style={[styles.headerTitle, { color: '#fff' }]}>Trip not found</Text>
        </View>
        <View style={{ padding: 16 }}>
          <Text style={{ color: tokens(theme).textSecondary }}>This trip could not be found or was deleted.</Text>
          <TouchableOpacity style={{ marginTop: 12 }} onPress={() => navigation.goBack()}>
            <Text style={{ color: tokens(theme).primaryFrom }}>Go back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );

  return (
    <View style={[styles.container, { backgroundColor: bg }]}> 
      <BackToHomeHeader />

      <View style={[styles.headerWrap, { backgroundColor: tokens(theme).primaryFrom }]}> 
        <Text style={[styles.headerTitle, { color: '#fff' }]}>{trip.title ?? `Trip ${trip.id}`}</Text>
        <Text style={[styles.headerMeta, { color: '#fff' }]}>{new Date(trip.date).toLocaleString()}</Text>
      </View>

      <View style={styles.content}>
        <View style={[styles.statsRow, theme === 'Dark' && styles.statsRowDark]}>
          <View style={styles.statBox}>
            <Text style={[styles.statLabel, { color: tokens(theme).textSecondary }]}>Duration</Text>
            <Text style={[styles.statValue, { color: tokens(theme).textPrimary }]}>{formatDuration(trip.durationSec ?? trip.duration)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statLabel, { color: tokens(theme).textSecondary }]}>Distance</Text>
            <Text style={[styles.statValue, { color: tokens(theme).textPrimary }]}>{settings.units === 'km' ? `${(trip.distanceKm ?? 0).toFixed(1)} km` : `${((trip.distanceKm ?? 0) * 0.621371).toFixed(1)} mi`}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statLabel, { color: tokens(theme).textSecondary }]}>Hazards</Text>
            <Text style={[styles.statValue, { color: tokens(theme).textPrimary }]}>{(trip.hazards ?? []).length}</Text>
          </View>
        </View>

        <View style={[styles.mapPreview, theme === 'Dark' && styles.mapPreviewDark]}>
          <Feather name="map" size={36} color={tokens(theme).muted} />
          <Text style={{ color: tokens(theme).muted, marginTop: 8 }}>Map preview</Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: tokens(theme).textPrimary }]}>Hazards</Text>
          <FlatList data={trip.hazards ?? []} keyExtractor={(i: any) => i.id} renderItem={renderHazard} ItemSeparatorComponent={() => <View style={{ height: 12 }} />} />
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={[styles.actionBtn, { borderColor: tokens(theme).muted }]} onPress={onShare}>
            <Feather name="share-2" size={16} color={tokens(theme).muted} />
            <Text style={[styles.actionText, { color: tokens(theme).muted, marginLeft: 8 }]}>Export</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtnDanger]} onPress={() => { console.log('Delete button pressed inline', tripId); setDebugDeleteState('pressed-inline'); onDelete(); }}>
            <Feather name="trash" size={16} color="#fff" />
            <Text style={[styles.actionText, { color: '#fff', marginLeft: 8 }]}>Delete</Text>
          </TouchableOpacity>
        </View>
        {debugDeleteState ? (
          <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
            <Text style={{ color: tokens(theme).muted }}>Debug: {debugDeleteState}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerWrap: { padding: 20 },
  headerTitle: { color: '#fff', fontSize: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  headerMeta: { color: '#fff', fontSize: 12, textAlign: 'center', marginTop: 6, fontFamily: 'Inter_400Regular' },
  content: { padding: 16 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  statsRowDark: {},
  statBox: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 12, marginBottom: 6, fontFamily: 'Inter_400Regular' },
  statValue: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  mapPreview: { height: 160, borderRadius: 12, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  mapPreviewDark: { backgroundColor: '#0F1724' },
  section: { marginTop: 8 },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_600SemiBold', marginBottom: 12 },
  hazardRow: { flexDirection: 'row', alignItems: 'flex-start' },
  hazardRowDark: {},
  severity: { width: 12, height: 12, borderRadius: 6, marginTop: 6, marginRight: 12 },
  hazardText: { flex: 1 },
  hazardTitle: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  hazardDesc: { fontSize: 13, marginTop: 4, fontFamily: 'Inter_400Regular' },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1 },
  actionBtnDanger: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#DC2626' },
  actionText: { fontFamily: 'Inter_600SemiBold' },
});
