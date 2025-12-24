import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { tokens } from '../theme';

export default function BackToHomeHeader() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => {
          // Prefer to go back in the stack; if not possible, navigate home
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if ((navigation as any).canGoBack && (navigation as any).canGoBack()) {
            (navigation as any).goBack();
          } else {
            navigation.navigate('Home' as any);
          }
        }}
        style={styles.back}
      >
        <Feather name="chevron-left" size={22} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 8, top: 8, zIndex: 20 },
  back: { padding: 8 },
});
