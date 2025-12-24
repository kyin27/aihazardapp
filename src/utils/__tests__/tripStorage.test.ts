import { loadTrips, saveTrip, loadTripById, deleteTrip } from '../tripStorage';

const sample = () => ({
  id: 't1',
  date: new Date().toISOString(),
  durationSec: 42,
  distanceKm: 3.2,
  hazards: [],
});

describe('tripStorage (smoke)', () => {
  beforeEach(async () => {
    // clear mock storage
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const AsyncStorage = require('@react-native-async-storage/async-storage');
    await AsyncStorage.clear();
  });

  test('save and load trips', async () => {
    const t = sample();
    await saveTrip(t as any);
    const trips = await loadTrips();
    expect(trips.length).toBe(1);
    expect(trips[0].id).toBe('t1');
  });

  test('loadTripById and deleteTrip', async () => {
    const t = sample();
    await saveTrip(t as any);
    const loaded = await loadTripById('t1');
    expect(loaded).toBeDefined();
    expect(loaded?.durationSec).toBe(42);
    await deleteTrip('t1');
    const trips = await loadTrips();
    expect(trips.length).toBe(0);
  });
});
