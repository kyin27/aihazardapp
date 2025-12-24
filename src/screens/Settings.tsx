import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { tokens } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function Settings({ navigation }: Props) {
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = React.useState(true);
  const { settings, setUnits } = useSettings();
  const units = settings.units;

  return (
    <View style={[styles.container, { backgroundColor: tokens(theme).background }]}>
      <View style={[styles.header, { backgroundColor: tokens(theme).primaryFrom }]}>
        <Text style={[styles.headerTitle, { color: '#fff' }]}>App Settings</Text>
      </View>

      <View style={styles.content}>
        {/* Theme */}
        <View style={styles.row}>
          <Text style={[styles.label, theme === 'Dark' && { color: '#fff' }]}>Theme</Text>
          <View style={styles.pickerRow}>
            <TouchableOpacity style={[styles.pickerOption, { borderColor: tokens(theme).border }, theme === 'Light' ? { backgroundColor: tokens(theme).primaryFrom, borderColor: tokens(theme).primaryFrom } : null]} onPress={() => setTheme('Light')}>
              <Text style={[theme === 'Light' ? styles.pickerActiveText : styles.pickerText, theme === 'Dark' && styles.pickerTextDark]}>Light</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.pickerOption, { borderColor: tokens(theme).border }, theme === 'Dark' ? { backgroundColor: tokens(theme).primaryFrom, borderColor: tokens(theme).primaryFrom } : null]} onPress={() => setTheme('Dark')}>
              <Text style={[theme === 'Dark' ? styles.pickerActiveText : styles.pickerText, theme === 'Dark' && styles.pickerTextDark]}>Dark</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Notification Types */}
        <TouchableOpacity style={[styles.buttonRow, { borderBottomColor: tokens(theme).border }]} onPress={() => navigation.navigate('NotificationTypes')}>
          <Text style={[styles.buttonText, { color: tokens(theme).textPrimary }]}>Notification Types</Text>
          <Feather name="chevron-right" size={20} color={tokens(theme).muted} />
        </TouchableOpacity>

        {/* Hazard Detection is a separate page (tab) per Figma; removed in-Settings link. */}

        {/* Notifications Toggle */}
        <View style={styles.row}>
          <Text style={[styles.label, theme === 'Dark' && { color: '#fff' }]}>Notifications</Text>
          <Switch value={notifications} onValueChange={setNotifications} />
        </View>

        {/* Units */}
        <View style={styles.row}>
          <Text style={[styles.label, theme === 'Dark' && { color: '#fff' }]}>Units</Text>
          <View style={styles.pickerRow}>
            <TouchableOpacity style={[styles.pickerOption, { borderColor: tokens(theme).border }, units === 'miles' ? { backgroundColor: tokens(theme).primaryFrom, borderColor: tokens(theme).primaryFrom } : null]} onPress={() => setUnits('miles')}>
              <Text style={[units === 'miles' ? styles.pickerActiveText : styles.pickerText, theme === 'Dark' && styles.pickerTextDark]}>miles</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.pickerOption, { borderColor: tokens(theme).border }, units === 'km' ? { backgroundColor: tokens(theme).primaryFrom, borderColor: tokens(theme).primaryFrom } : null]} onPress={() => setUnits('km')}>
              <Text style={[units === 'km' ? styles.pickerActiveText : styles.pickerText, theme === 'Dark' && styles.pickerTextDark]}>km</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FAQ */}
        <TouchableOpacity style={[styles.buttonRow, { borderBottomColor: tokens(theme).border }]} onPress={() => navigation.navigate('FAQ')}>
          <Text style={[styles.buttonText, { color: tokens(theme).textPrimary }]}>FAQ</Text>
          <Feather name="chevron-right" size={20} color={tokens(theme).muted} />
        </TouchableOpacity>

        {/* Contact Us */}
        <TouchableOpacity style={[styles.buttonRow, { borderBottomColor: tokens(theme).border }]} onPress={() => navigation.navigate('Contact')}>
          <Text style={[styles.buttonText, { color: tokens(theme).textPrimary }]}>Contact Us</Text>
          <Feather name="chevron-right" size={20} color={tokens(theme).muted} />
        </TouchableOpacity>

        {/* Re-run Onboarding */}
        <TouchableOpacity style={[styles.buttonRow, { borderBottomColor: tokens(theme).border }]} onPress={() => navigation.navigate('Onboarding')}>
          <Text style={[styles.buttonText, { color: tokens(theme).textPrimary }]}>View Tutorial</Text>
          <Feather name="chevron-right" size={20} color={tokens(theme).muted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  containerDark: { backgroundColor: '#0B1220' },
  header: { padding: 20 },
  headerTitle: { color: '#fff', fontSize: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  content: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  label: { fontSize: 16, fontFamily: 'Inter_400Regular' },
  pickerRow: { flexDirection: 'row', gap: 8 },
  pickerOption: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginLeft: 8 },
  pickerActive: {},
  pickerText: { color: '#333', fontFamily: 'Inter_400Regular' },
  pickerTextDark: { color: '#fff', fontFamily: 'Inter_400Regular' },
  pickerActiveText: { color: '#fff', fontFamily: 'Inter_600SemiBold' },
  buttonRow: { paddingVertical: 14, borderBottomWidth: 1, borderColor: '#eee' },
  buttonText: { fontSize: 16, fontFamily: 'Inter_400Regular' },
});
