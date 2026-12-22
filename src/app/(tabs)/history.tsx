import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { getDailyExpenseSummaries } from '@/db/expenseService';
import { getAllSalaryCycles } from '@/db/trackerService';
import { DailyExpenseSummary, Tracker } from '@/types/models';
import { formatBDT } from '@/utils/currency';
import { formatShortDate } from '@/utils/dateHelpers';



export default function HistoryScreen() {
  const [cycles, setCycles] = useState<Tracker[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  const [days, setDays] = useState<DailyExpenseSummary[]>([]);

  const loadCyclesAndDays = useCallback(async (targetId?: number) => {
    const list = await getAllSalaryCycles();
    setCycles(list);
    const activeId = targetId ?? selectedCycleId ?? list[0]?.id ?? null;
    setSelectedCycleId(activeId);

    if (activeId) {
      const summaries = await getDailyExpenseSummaries(activeId);
      setDays(summaries);
    } else {
      setDays([]);
    }
  }, [selectedCycleId]);

  useFocusEffect(
    useCallback(() => {
      loadCyclesAndDays();
    }, [loadCyclesAndDays])
  );

  const cycleTotal = days.reduce((s, d) => s + d.daily_total, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Select Salary Cycle</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cycleBar}>
        {cycles.map((c) => {
          const active = c.id === selectedCycleId;
          return (
            <TouchableOpacity
              key={c.id}
              style={[styles.cycleChip, active && styles.cycleActive]}
              onPress={() => loadCyclesAndDays(c.id)}
            >
              <Text style={[styles.cycleText, active && styles.cycleTextActive]}>
                {formatShortDate(c.start_date)} - {formatShortDate(c.end_date)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Cycle Total Spent</Text>
        <Text style={styles.totalValue}>{formatBDT(cycleTotal)}</Text>
      </View>

      {days.length === 0 ? (
        <Text style={styles.empty}>এই সাইকেলে কোনো খরচ নেই।</Text>
      ) : (
        days.map((d) => (
          <TouchableOpacity
            key={d.expense_date}
            style={styles.dayCard}
            onPress={() =>
              router.push({
                pathname: '/day-detail/[date]',
                params: { date: d.expense_date, trackerId: String(selectedCycleId) },
              })
            }
          >
            <View>
              <Text style={styles.dayDate}>{d.expense_date}</Text>
              <Text style={styles.dayItems}>{d.item_count} entries • Tap for details</Text>
            </View>
            <Text style={styles.dayAmount}>{formatBDT(d.daily_total)}</Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16 },
  heading: { color: '#CBD5E1', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  cycleBar: { marginBottom: 14 },
  cycleChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: '#1E293B',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cycleActive: { backgroundColor: '#10B98122', borderColor: '#10B981' },
  cycleText: { color: '#94A3B8', fontSize: 12 },
  cycleTextActive: { color: '#10B981', fontWeight: '700' },
  totalBox: {
    backgroundColor: '#1E293B',
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { color: '#94A3B8', fontSize: 13 },
  totalValue: { color: '#F87171', fontSize: 18, fontWeight: '800' },
  empty: { color: '#94A3B8', textAlign: 'center', marginTop: 24 },
  dayCard: {
    backgroundColor: '#1E293B',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  dayDate: { color: '#F8FAFC', fontSize: 15, fontWeight: '700' },
  dayItems: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  dayAmount: { color: '#10B981', fontSize: 15, fontWeight: '700' },
});