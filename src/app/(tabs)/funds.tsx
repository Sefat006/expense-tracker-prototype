import React, { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ParallelFundCard } from '@/components/ParallelFundCard';
import { getTotalSpentByTracker } from '@/db/expenseService';
import {
  createTracker,
  deleteTracker,
  getParallelFunds,
} from '@/db/trackerService';
import { Tracker } from '@/types/models';

export default function FundsScreen() {
  const [funds, setFunds] = useState<{ tracker: Tracker; spent: number }[]>([]);
  const [name, setName] = useState('');
  const [reserve, setReserve] = useState('');

  const load = useCallback(async () => {
    const list = await getParallelFunds();
    const mapped = await Promise.all(
      list.map(async (tracker) => ({
        tracker,
        spent: await getTotalSpentByTracker(tracker.id),
      }))
    );
    setFunds(mapped);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleAddFund = async () => {
    const amount = parseFloat(reserve);
    if (!name.trim() || Number.isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid input', 'Fund-এর নাম এবং Reserve অ্যামাউন্ট দিন।');
      return;
    }
    await createTracker({
      name,
      type: 'fund',
      budget_amount: amount,
    });
    setName('');
    setReserve('');
    load();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.formCard}>
        <Text style={styles.heading}>Create Parallel Fund</Text>
        <TextInput
          style={styles.input}
          placeholder="Name (e.g. Charity Fund, Emergency)"
          placeholderTextColor="#64748B"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Reserve amount (e.g. 100)"
          placeholderTextColor="#64748B"
          keyboardType="numeric"
          value={reserve}
          onChangeText={setReserve}
        />
        <TouchableOpacity style={styles.btn} onPress={handleAddFund}>
          <Text style={styles.btnText}>+ Add Fund</Text>
        </TouchableOpacity>
      </View>

      {funds.map(({ tracker, spent }) => (
        <View key={tracker.id}>
          <ParallelFundCard
            fund={tracker}
            spent={spent}
            onPress={() =>
              router.push({
                pathname: '/add-expense',
                params: { trackerId: String(tracker.id) },
              })
            }
          />
          {tracker.name !== 'Charity Fund' && (
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={async () => {
                await deleteTracker(tracker.id);
                load();
              }}
            >
              <Text style={styles.removeText}>Remove {tracker.name}</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16 },
  formCard: {
    backgroundColor: '#1E293B',
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  heading: { color: '#F8FAFC', fontSize: 15, fontWeight: '700', marginBottom: 10 },
  input: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  btn: { backgroundColor: '#10B981', paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#052E16', fontWeight: '700' },
  removeBtn: { alignSelf: 'flex-end', marginTop: -4, marginBottom: 12 },
  removeText: { color: '#F87171', fontSize: 12 },
});