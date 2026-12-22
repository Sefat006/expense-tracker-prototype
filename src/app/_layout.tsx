import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { initDatabase } from '../db/database';
import { WebPhoneFrame } from '../components/WebPhoneFrame';

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initDatabase()
      .then(() => setReady(true))
      .catch((err) => setError(err?.message || 'Database init failed'));
  }, []);

  if (error) {
    return (
      <WebPhoneFrame>
        <View style={styles.center}>
          <Text style={styles.errText}>DB Error: {error}</Text>
        </View>
      </WebPhoneFrame>
    );
  }

  if (!ready) {
    return (
      <WebPhoneFrame>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      </WebPhoneFrame>
    );
  }

  return (
    <WebPhoneFrame>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#0F172A' },
          headerTintColor: '#F8FAFC',
          contentStyle: { backgroundColor: '#0F172A' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add-expense"
          options={{ presentation: 'modal', title: 'Add Expense' }}
        />
        <Stack.Screen name="day-detail/[date]" options={{ title: 'Day Expenses' }} />
      </Stack>
    </WebPhoneFrame>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errText: { color: '#F87171', fontSize: 14, textAlign: 'center' },
});