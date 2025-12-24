import AsyncStorage from '@react-native-async-storage/async-storage';

export const HAZARD_STORAGE_KEY = '@hazard_settings_v1';

export type SensitivityLevel = 'low' | 'medium' | 'high';

// Add schemaVersion to support migrations of stored settings
export type HazardSettings = {
  detectionSensitivity: SensitivityLevel;
  vehicleDetection: boolean;
  trafficLightDetection: boolean;
  stopSignDetection: boolean;
  pedestrianDetection: boolean;
  obstacleDetection: boolean;
  audioAlerts: boolean;
  wakePhrase: 'Ok Safety' | 'Hey Guardian' | 'Alert Mode';
  speakerVolume: number;
  microphoneSensitivity: SensitivityLevel;
  // optional schema version for migrations
  schemaVersion?: number;
};

export const defaultHazardSettings: HazardSettings = {
  detectionSensitivity: 'medium',
  vehicleDetection: true,
  trafficLightDetection: true,
  stopSignDetection: true,
  pedestrianDetection: true,
  obstacleDetection: true,
  audioAlerts: true,
  wakePhrase: 'Ok Safety',
  speakerVolume: 70,
  microphoneSensitivity: 'medium',
  schemaVersion: 1,
};

export async function loadHazardSettings(): Promise<HazardSettings | null> {
  try {
    const raw = await AsyncStorage.getItem(HAZARD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);

    // Run migrations for legacy schema if needed
    const migrated = await migrateIfNeeded(parsed);

    // Basic validation: ensure at least speakerVolume exists
    if (typeof migrated.speakerVolume === 'number') return migrated as HazardSettings;
    return null;
  } catch (e) {
    // If parse fails or other error, return null so caller uses defaults
    console.warn('Failed to load hazard settings', e);
    return null;
  }
}

async function migrateIfNeeded(parsed: any): Promise<any> {
  if (!parsed || typeof parsed !== 'object') return parsed;

  let didMigrate = false;
  const out = { ...parsed };

  // Remove deprecated `vibrationFeedback` if it exists
  if ('vibrationFeedback' in out) {
    delete out.vibrationFeedback;
    didMigrate = true;
  }

  // Ensure schemaVersion exists
  if (!('schemaVersion' in out)) {
    out.schemaVersion = 1;
    didMigrate = true;
  }

  if (didMigrate) {
    try {
      await AsyncStorage.setItem(HAZARD_STORAGE_KEY, JSON.stringify(out));
      console.log('Migrated hazard settings to schemaVersion', out.schemaVersion);
    } catch (e) {
      console.warn('Failed to save migrated hazard settings', e);
    }
  }

  return out;
}

export async function saveHazardSettings(settings: HazardSettings): Promise<void> {
  try {
    const payload = { ...settings, schemaVersion: settings.schemaVersion ?? 1 };
    await AsyncStorage.setItem(HAZARD_STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('Failed to save hazard settings', e);
    throw e;
  }
}

export async function clearHazardSettings(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HAZARD_STORAGE_KEY);
  } catch (e) {
    console.warn('Failed to clear hazard settings', e);
    throw e;
  }
}
