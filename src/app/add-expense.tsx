import React, { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { addExpense } from '@/db/expenseService';
import { getAllSalaryCycles, getParallelFunds } from '@/db/trackerService';
import { Tracker } from '@/types/models';
import { getLocalDateISO } from '@/utils/dateHelpers';

export default function AddExpenseScreen() {
  const params = useLocalSearchParams<{ trackerId?: string }>();
  const [trackers, setTrackers] = useState<Tracker[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dateISO, setDateISO] = useState(getLocalDateISO());
  const [note, setNote] = useState('');

  useEffect(() => {
    (async () => {
      const [cycles, funds] = await Promise.all([
        getAllSalaryCycles(),
        getParallelFunds(),
      ]);
      const all = [...cycles, ...funds];
      setTrackers(all);

      if (params.trackerId) {
        setSelectedId(Number(params.trackerId));
      } else if (all.length > 0) {
        setSelectedId(all[0].id);
      }
    })();
  }, [params.trackerId]);

  const handleSave = async () => {
    if (!selectedId) {
      Alert.alert('Select tracker', 'আগে একটি Salary Cycle বা Fund তৈরি করুন।');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (!title.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid input', 'কোথায় খরচ (Title) এবং সঠিক Amount দিন।');
      return;
    }

    await addExpense({
      tracker_id: selectedId,
      title,
      amount: parsedAmount,
      expense_date: dateISO.trim() || getLocalDateISO(),
      note,
    });

    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Tracker / Fund</Text>
      <View style={styles.chips}>
        {trackers.map((t) => {
          const active = t.id === selectedId;
          return (
            <TouchableOpacity
              key={t.id}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedId(t.id)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {t.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Where did you spend?</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Bazar, Rickshaw, Tea"
        placeholderTextColor="#64748B"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Amount (BDT)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 150"
        placeholderTextColor="#64748B"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={dateISO}
        onChangeText={setDateISO}
        placeholderTextColor="#64748B"
      />

      <Text style={styles.label}>Note (Optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Extra detail"
        placeholderTextColor="#64748B"
        value={note}
        onChangeText={setNote}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveText}>Save Expense</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  label: { color: '#CBD5E1', fontSize: 13, fontWeight: '600', marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipActive: { backgroundColor: '#10B98122', borderColor: '#10B981' },
  chipText: { color: '#94A3B8', fontSize: 12 },
  chipTextActive: { color: '#10B981', fontWeight: '700' },
  input: {
    backgroundColor: '#1E293B',
    color: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  saveBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  saveText: { color: '#052E16', fontSize: 15, fontWeight: '700' },
});