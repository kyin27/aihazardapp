import React from 'react';
import { View, Text, StyleSheet, Linking, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import BackToHomeHeader from '../components/BackToHomeHeader';
import { tokens } from '../theme';

export default function Contact() {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: tokens(theme).background }]}>
      <BackToHomeHeader />
      <View style={[styles.header, { backgroundColor: tokens(theme).primaryFrom }]}>
        <Text style={[styles.headerTitle, { color: '#fff' }]}>Contact</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.content}>
          <Text style={[{ marginBottom: 12, color: tokens(theme).textSecondary }]}>If you have questions or feedback, contact the team.</Text>
          <TouchableOpacity onPress={() => Linking.openURL('mailto:support@example.com')} style={[styles.button, { backgroundColor: tokens(theme).primaryFrom }]}>
            <Text style={styles.buttonText}>Email Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20 },
  headerTitle: { color: '#fff', fontSize: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  content: { padding: 16 },
  button: { padding: 12, borderRadius: 8, marginTop: 8 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '600', fontFamily: 'Inter_600SemiBold' },
});
