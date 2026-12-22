import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { deleteExpense, getExpensesByDate } from '@/db/expenseService';
import { Expense } from '@/types/models';
import { formatBDT } from '@/utils/currency';

export default function DayDetailScreen() {
  const { date, trackerId } = useLocalSearchParams<{ date: string; trackerId: string }>();
  const [items, setItems] = useState<Expense[]>([]);

  const load = useCallback(async () => {
    if (!date || !trackerId) return;
    const rows = await getExpensesByDate(Number(trackerId), date);
    setItems(rows);
  }, [date, trackerId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const total = items.reduce((s, i) => s + i.amount, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.dateTitle}>{date}</Text>
      <Text style={styles.total}>Day Total: {formatBDT(total)}</Text>

      {items.map((item) => (
        <View key={item.id} style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.title}</Text>
            {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
          </View>
          <Text style={styles.amount}>{formatBDT(item.amount)}</Text>
          <TouchableOpacity
            onPress={async () => {
              await deleteExpense(item.id);
              load();
            }}
            style={styles.delBtn}
          >
            <Text style={styles.delText}>Delete</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16 },
  dateTitle: { color: '#F8FAFC', fontSize: 20, fontWeight: '800' },
  total: { color: '#10B981', fontSize: 15, fontWeight: '700', marginBottom: 14 },
  row: {
    backgroundColor: '#1E293B',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: { color: '#F8FAFC', fontSize: 15, fontWeight: '600' },
  note: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  amount: { color: '#F87171', fontSize: 14, fontWeight: '700' },
  delBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  delText: { color: '#F87171', fontSize: 11, fontWeight: '600' },
});