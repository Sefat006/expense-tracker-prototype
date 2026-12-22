import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { webStore } from '@/db/webStorageAdapter';

export default function BackupScreen() {
  const [jsonText, setJsonText] = useState('');

  const handleExport = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      trackers: webStore.getTrackers(),
      expenses: webStore.getExpenses(),
      counters: webStore.getCounters(),
      counter_logs: webStore.getCounterLogs(),
    };
    const serialized = JSON.stringify(payload, null, 2);
    setJsonText(serialized);

    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(serialized).catch(() => {});
    }
    Alert.alert('Exported', 'JSON backup নিচে তৈরি হয়েছে (Web-এ কপিও করা হয়েছে)।');
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed.trackers)) webStore.setTrackers(parsed.trackers);
      if (Array.isArray(parsed.expenses)) webStore.setExpenses(parsed.expenses);
      if (Array.isArray(parsed.counters)) webStore.setCounters(parsed.counters);
      if (Array.isArray(parsed.counter_logs)) webStore.setCounterLogs(parsed.counter_logs);
      Alert.alert('Imported', 'Backup ডেটা সফলভাবে রিস্টোর হয়েছে।');
    } catch {
      Alert.alert('Invalid JSON', 'সঠিক ব্যাকআপ JSON পেস্ট করুন।');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Offline JSON Backup</Text>
      <Text style={styles.sub}>
        ফোন রিসেট বা বদলানোর আগে এই JSON সেভ করে রাখুন। (Native APK-তে ফাইল সেভ/শেয়ারের জন্য `expo-file-system` যুক্ত করা যাবে।)
      </Text>

      <View style={styles.row}>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
          <Text style={styles.exportText}>Export JSON</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.importBtn} onPress={handleImport}>
          <Text style={styles.importText}>Import JSON</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.box}
        multiline
        value={jsonText}
        onChangeText={setJsonText}
        placeholder="Exported JSON will appear here, or paste JSON to restore..."
        placeholderTextColor="#64748B"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16 },
  heading: { color: '#F8FAFC', fontSize: 18, fontWeight: '700', marginBottom: 4 },
  sub: { color: '#94A3B8', fontSize: 12, marginBottom: 14, lineHeight: 18 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  exportBtn: {
    flex: 1,
    backgroundColor: '#10B981',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  exportText: { color: '#052E16', fontWeight: '700' },
  importBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#10B981',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  importText: { color: '#10B981', fontWeight: '700' },
  box: {
    backgroundColor: '#1E293B',
    color: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    minHeight: 260,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
});