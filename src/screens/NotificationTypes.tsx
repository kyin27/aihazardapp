import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation';
import { useTheme } from '../context/ThemeContext';
import BackToHomeHeader from '../components/BackToHomeHeader';
import { tokens } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationTypes'>;

export default function NotificationTypes({ navigation }: Props) {
  const { theme } = useTheme();
  const [summaryOfPreviousTrip, setSummaryOfPreviousTrip] = React.useState(true);
  const [suspiciousAlerts, setSuspiciousAlerts] = React.useState(true);
  const [dailyReminders, setDailyReminders] = React.useState(false);

  return (
    <View style={[styles.container, { backgroundColor: tokens(theme).background }]}>
      <BackToHomeHeader />
      <View style={[styles.header, { backgroundColor: tokens(theme).primaryFrom }]}> 
        <Text style={[styles.headerTitle, { color: '#fff' }]}>Notification Types</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.content}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Summary of Previous Trip</Text>
          <Switch value={summaryOfPreviousTrip} onValueChange={setSummaryOfPreviousTrip} />
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Suspicious Alerts</Text>
          <Switch value={suspiciousAlerts} onValueChange={setSuspiciousAlerts} />
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: tokens(theme).textPrimary }]}>Daily Reminders</Text>
          <Switch value={dailyReminders} onValueChange={setDailyReminders} />
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 20 },
  back: { padding: 6, marginRight: 8 },
  headerTitle: { fontSize: 20, textAlign: 'center', flex: 1, fontFamily: 'Inter_600SemiBold' },
  containerDark: { backgroundColor: '#0B1220' },
  labelDark: { color: '#fff' },
  label: { fontFamily: 'Inter_400Regular' },
  content: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  label: { fontSize: 16 },
});
