import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import BackToHomeHeader from '../components/BackToHomeHeader';
import { tokens } from '../theme';

export default function FAQ() {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: tokens(theme).background }]}> 
      <BackToHomeHeader />
      <View style={[styles.header, { backgroundColor: tokens(theme).primaryFrom }]}>
        <Text style={[styles.headerTitle, { color: '#fff' }]}>FAQ</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.content}>
        <Text style={[styles.question, { color: tokens(theme).textPrimary }]}>How does hazard detection work?</Text>
        <Text style={[styles.answer, { color: tokens(theme).textSecondary }]}>This demo uses a sample dataset and UI to show settings; production would integrate with the AI detection backend.</Text>

        <Text style={[styles.question, { color: tokens(theme).textPrimary }]}>How are notifications delivered?</Text>
        <Text style={[styles.answer, { color: tokens(theme).textSecondary }]}>Notifications are delivered via platform push or local notifications if enabled by the user.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20 },
  headerTitle: { color: '#fff', fontSize: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  content: { paddingTop: 12 },
  question: { fontFamily: 'Inter_600SemiBold', marginTop: 12 },
  answer: { marginTop: 6, color: '#444' },
  answerDark: { marginTop: 6, color: '#ddd' },
});
