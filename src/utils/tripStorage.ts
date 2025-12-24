import AsyncStorage from '@react-native-async-storage/async-storage';

export const TRIP_KEY = '@trips_v1';

export type Hazard = { id: string; time: string; type: string; severity: string; description?: string };
export type Trip = {
  id: string;
  date: string;
  durationSec: number;
  distanceKm: number;
  hazards: Hazard[];
  metadata?: Record<string, any>;
  schemaVersion?: number;
};

export async function loadTrips(): Promise<Trip[]> {
  try {
    const raw = await AsyncStorage.getItem(TRIP_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Trip[];
    return parsed;
  } catch (e) {
    console.warn('Failed to load trips', e);
    return [];
  }
}

export async function saveTrips(trips: Trip[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TRIP_KEY, JSON.stringify(trips));
  } catch (e) {
    console.warn('Failed to save trips', e);
  }
}

export async function saveTrip(trip: Trip): Promise<void> {
  const trips = await loadTrips();
  const idx = trips.findIndex((t) => t.id === trip.id);
  if (idx >= 0) trips[idx] = trip;
  else trips.unshift(trip);
  await saveTrips(trips);
}

export async function loadTripById(id: string): Promise<Trip | undefined> {
  const trips = await loadTrips();
  return trips.find((t) => t.id === id);
}

export async function deleteTrip(id: string): Promise<void> {
  console.log('deleteTrip start', id);
  const trips = await loadTrips();
  const out = trips.filter((t) => t.id !== id);
  await saveTrips(out);
  console.log('deleteTrip complete', id, { before: trips.length, after: out.length });
}
