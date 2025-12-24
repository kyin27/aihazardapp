import React from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import Slider from '@react-native-community/slider';
import { useTheme } from '../context/ThemeContext';
import { tokens } from '../theme';
import { loadHazardSettings, saveHazardSettings, defaultHazardSettings, HazardSettings as HazardSettingsType } from '../utils/hazardStorage';

type SensitivityLevel = 'low' | 'medium' | 'high';
// Note: vibration feedback option removed per design; defaults live in `defaultHazardSettings` helper

export default function HazardSettings() {
  const { theme } = useTheme();
  const [useCamera, setUseCamera] = React.useState(true);
  const [settings, setSettings] = React.useState(defaultHazardSettings);
  const [sensitivity, setSensitivity] = React.useState(0.7);
  const [loading, setLoading] = React.useState(true);

  const restoreDefaults = async () => {
    setSettings(defaultHazardSettings);
    setUseCamera(true);
    setSensitivity(defaultHazardSettings.speakerVolume / 100);
    try {
      await saveHazardSettings(defaultHazardSettings as HazardSettingsType);
    } catch (e) {
      Alert.alert('Failed to restore defaults');
    }
  };

  const saveChanges = async () => {
    try {
      await saveHazardSettings(settings as HazardSettingsType);
      Alert.alert('Settings saved', 'Your hazard detection settings have been saved.');
    } catch (e) {
      Alert.alert('Save failed', 'Unable to persist settings');
    }
  };

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const stored = await loadHazardSettings();
        if (!mounted) return;
        if (stored) {
          // merge with defaults to handle any missing keys
          setSettings({ ...defaultHazardSettings, ...stored });
          setSensitivity((stored.speakerVolume ?? defaultHazardSettings.speakerVolume) / 100);
        } else {
          setSettings(defaultHazardSettings);
          setSensitivity(defaultHazardSettings.speakerVolume / 100);
        }
      } catch (e) {
        console.warn('Error loading hazard settings', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: tokens(theme).background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={tokens(theme).primaryFrom} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: tokens(theme).background }]}> 
      <View style={[styles.header, { backgroundColor: tokens(theme).primaryFrom }]}>
        <Text style={[styles.headerTitle, { color: '#fff' }]}>Control</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.content}>
        {/* Camera */}
        <View style={styles.row}>
          <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Use Camera</Text>
          <Switch value={useCamera} onValueChange={setUseCamera} />
        </View>

        {/* Detection sensitivity */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Detection Sensitivity</Text>
          <View style={styles.pickerRow}> 
            {(['low', 'medium', 'high'] as SensitivityLevel[]).map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.pickerOption,
                  settings.detectionSensitivity === level
                    ? { backgroundColor: tokens(theme).primaryFrom, borderColor: tokens(theme).primaryFrom }
                    : { borderColor: tokens(theme).border },
                ]}
                onPress={() => setSettings({ ...settings, detectionSensitivity: level })}
              >
                <Text
                  style={[
                    styles.pickerText,
                    { color: settings.detectionSensitivity === level ? '#fff' : tokens(theme).textPrimary },
                    settings.detectionSensitivity === level ? styles.pickerActiveText : null,
                  ]}
                >
                  {level}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Detection toggles */}
        {[
          ['Vehicle Detection', 'vehicleDetection'],
          ['Traffic Light Detection', 'trafficLightDetection'],
          ['Stop Sign Detection', 'stopSignDetection'],
          ['Pedestrian Detection', 'pedestrianDetection'],
          ['Obstacle Detection', 'obstacleDetection'],
        ].map(([label, key]) => (
          <View style={styles.row} key={key as string}>
            <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>{label}</Text>
            <Switch value={(settings as any)[key]} onValueChange={(val) => setSettings({ ...settings, [key]: val })} />
          </View>
        ))}

        {/* Vibration Feedback removed per design */}

        {/* Audio Alerts */}
        <View style={styles.row}>
          <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Audio Alerts</Text>
          <Switch value={settings.audioAlerts} onValueChange={(val) => setSettings({ ...settings, audioAlerts: val })} />
        </View>

        {/* Wake Phrase */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Wake Phrase</Text>
          <View style={styles.pickerRow}>
            {(['Ok Safety', 'Hey Guardian', 'Alert Mode'] as const).map((phrase) => (
              <TouchableOpacity
                key={phrase}
                style={[styles.pickerOption, settings.wakePhrase === phrase ? { backgroundColor: tokens(theme).primaryFrom, borderColor: tokens(theme).primaryFrom } : { borderColor: tokens(theme).border }]}
                onPress={() => setSettings({ ...settings, wakePhrase: phrase })}
              >
                <Text
                  style={[
                    styles.pickerText,
                    { color: settings.wakePhrase === phrase ? '#fff' : tokens(theme).textPrimary },
                    settings.wakePhrase === phrase ? styles.pickerActiveText : null,
                  ]}
                >
                  {phrase}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Speaker Volume */}
        <View style={styles.section}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Speaker Volume</Text>
            <Text style={{ color: tokens(theme).textSecondary }}>{settings.speakerVolume}%</Text>
          </View>
          <Slider
            value={settings.speakerVolume}
            onValueChange={(v) => setSettings({ ...settings, speakerVolume: Math.round(v) })}
            minimumValue={0}
            maximumValue={100}
            minimumTrackTintColor={tokens(theme).primaryFrom}
            maximumTrackTintColor={tokens(theme).muted}
          />
        </View>

        {/* Microphone Sensitivity */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Microphone Sensitivity</Text>
          <View style={styles.pickerRow}> 
            {(['low', 'medium', 'high'] as SensitivityLevel[]).map((level) => (
              <TouchableOpacity
                key={level}
                style={[styles.pickerOption, settings.microphoneSensitivity === level ? { backgroundColor: tokens(theme).primaryFrom, borderColor: tokens(theme).primaryFrom } : { borderColor: tokens(theme).border }]}
                onPress={() => setSettings({ ...settings, microphoneSensitivity: level })}
              >
                <Text
                  style={[
                    styles.pickerText,
                    { color: settings.microphoneSensitivity === level ? '#fff' : tokens(theme).textPrimary },
                    settings.microphoneSensitivity === level ? styles.pickerActiveText : null,
                  ]}
                >
                  {level}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
          <TouchableOpacity onPress={saveChanges} style={[styles.primaryButton, { backgroundColor: tokens(theme).primaryFrom }]}> 
            <Text style={[styles.primaryButtonText]}>Save Changes</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { restoreDefaults(); Alert.alert('Defaults restored'); }} style={[styles.secondaryButton, { borderColor: tokens(theme).border }]}> 
            <Text style={[styles.secondaryButtonText, { color: tokens(theme).textPrimary }]}>Restore Defaults</Text>
          </TouchableOpacity>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  containerDark: { backgroundColor: '#0B1220' },
  header: { padding: 20 },
  headerTitle: { color: '#fff', fontSize: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  content: { paddingTop: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  label: { fontSize: 16, fontFamily: 'Inter_400Regular' },
  section: { marginTop: 12 },
  pickerRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  pickerOption: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  pickerText: { fontFamily: 'Inter_400Regular' },
  pickerActiveText: { color: '#fff', fontFamily: 'Inter_600SemiBold' },
  primaryButton: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontFamily: 'Inter_600SemiBold' },
  secondaryButton: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', borderWidth: 1 },
  secondaryButtonText: { fontFamily: 'Inter_600SemiBold' },
});
