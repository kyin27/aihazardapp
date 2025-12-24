import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
/* No back button on history per design */
import { tokens } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { loadTrips } from '../utils/tripStorage';
import { deleteTrip } from '../utils/tripStorage';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'TripHistory'>;

export default function TripHistory({ navigation }: Props) {
  const { theme } = useTheme();
  const { settings } = useSettings();
  const bg = tokens(theme).background;
  const [trips, setTrips] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [refreshing, setRefreshing] = React.useState<boolean>(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const items = await loadTrips();
    setTrips(items);
    setLoading(false);
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const renderItem = ({ item }: any) => {
    const distanceLabel = settings.units === 'km' ? `${item.distanceKm?.toFixed(1)} km` : `${(item.distanceKm * 0.621371).toFixed(1)} mi`;

    const onDeletePress = async () => {
      const confirmMsg = 'Are you sure you want to delete this trip? This cannot be undone.';
      try {
        let shouldDelete = false;
        if (Platform.OS === 'web') {
          shouldDelete = confirm(confirmMsg);
        } else {
          // show native confirm dialog
          await new Promise<void>((resolve) => {
            Alert.alert('Delete trip', confirmMsg, [
              { text: 'Cancel', style: 'cancel', onPress: () => resolve() },
              { text: 'Delete', style: 'destructive', onPress: () => { shouldDelete = true; resolve(); } },
            ]);
          });
        }

        if (!shouldDelete) return;
        await deleteTrip(item.id);
        setTrips((prev) => prev.filter((t) => t.id !== item.id));
      } catch (e) {
        console.warn('Failed to delete trip', e);
        if (Platform.OS === 'web') alert('Delete failed: Unable to delete trip.');
        else Alert.alert('Delete failed', 'Unable to delete trip.');
      }
    };

    return (
      <View style={[styles.card, theme === 'Dark' ? styles.cardDark : styles.cardLight]}>
        <View style={styles.cardRow}>
          <TouchableOpacity style={styles.cardTextTouchable} onPress={() => navigation.navigate('TripDetails', { tripId: item.id })}>
            <View style={styles.cardText}>
              <Text style={[styles.itemTitle, theme === 'Dark' && styles.itemTitleDark]}>{item.title ?? `Trip ${item.id}`}</Text>
              <Text style={[styles.itemMeta, theme === 'Dark' && styles.itemMetaDark]}>{new Date(item.date).toLocaleDateString()} • {distanceLabel} • {item.hazards?.length ?? 0} hazards</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.cardRight}>
            <View style={[styles.badge, (item.hazards?.length ?? 0) > 0 ? styles.badgeActive : styles.badgeInactive]}>
              <Text style={[styles.badgeText, (item.hazards?.length ?? 0) > 0 ? styles.badgeTextActive : styles.badgeTextInactive]}>{item.hazards?.length ?? 0}</Text>
            </View>
            <TouchableOpacity onPress={() => { console.log('History delete pressed', item.id); onDeletePress(); }} style={{ padding: 8, marginLeft: 8 }}>
              <Feather name="trash-2" size={18} color={theme === 'Dark' ? '#FCA5A5' : '#DC2626'} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('TripDetails', { tripId: item.id })} style={{ padding: 8, marginLeft: 8 }}>
              <Feather name="chevron-right" size={18} color={tokens(theme).muted} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (loading)
    return (
      <View style={[styles.container, { backgroundColor: bg }]}> 
        <View style={[styles.headerWrap, { backgroundColor: tokens(theme).primaryFrom }]}> 
          <Text style={[styles.headerTitle, { color: '#fff' }]}>Trip History</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" />
        </View>
      </View>
    );

  return (
    <View style={[styles.container, { backgroundColor: bg }]}> 
      <View style={[styles.headerWrap, { backgroundColor: tokens(theme).primaryFrom }]}> 
        <Text style={[styles.headerTitle, { color: '#fff' }]}>Trip History</Text>
      </View>

      <FlatList
        data={trips}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={() => (
          <View style={styles.empty}><Text style={{ color: tokens(theme).textSecondary }}>No trips yet</Text></View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  containerDark: { backgroundColor: '#0B1220' },
  headerWrap: { padding: 20 },
  headerTitle: { color: '#fff', fontSize: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  card: { borderRadius: 12, padding: 16, alignItems: 'center', flexDirection: 'row' },
  cardLight: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#EFEFEF' },
  cardDark: { backgroundColor: '#111827' },
  cardRow: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardText: { flex: 1, paddingRight: 12 },
  cardTextTouchable: { flex: 1 },
  cardRight: { alignItems: 'flex-end' },
  itemTitle: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  itemTitleDark: { color: '#fff' },
  itemMeta: { marginTop: 6, color: '#6B7280' },
  itemMetaDark: { color: '#9CA3AF' },
  badge: { minWidth: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  badgeActive: { backgroundColor: '#DC2626' },
  badgeInactive: { backgroundColor: '#E5E7EB' },
  badgeText: { fontFamily: 'Inter_600SemiBold' },
  badgeTextActive: { color: '#fff' },
  badgeTextInactive: { color: '#6B7280' },
  empty: { padding: 20, alignItems: 'center' },
});
