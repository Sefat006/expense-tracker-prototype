import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Tracker } from '../types/models';
import { formatBDT } from '../utils/currency';

interface Props {
  fund: Tracker;
  spent: number;
  onPress: () => void;
}

export function ParallelFundCard({ fund, spent, onPress }: Props) {
  const remaining = fund.budget_amount - spent;
  const percent =
    fund.budget_amount > 0
      ? Math.min(100, Math.round((spent / fund.budget_amount) * 100))
      : 0;

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <Text style={styles.name}>{fund.name}</Text>

      <View style={styles.topRow}>
        <Text style={styles.meta}>
          <Text style={styles.spentStrong}>{spent} / {formatBDT(fund.budget_amount)}</Text>{' '}
          <Text style={styles.goalLabel}>Goal</Text>
        </Text>
        <Text style={[styles.percent, remaining < 0 && styles.danger]}>{percent}%</Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${percent}%` },
            remaining < 0 && styles.fillDanger,
          ]}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C2224',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#262E31',
  },
  name: { color: '#F8FAFC', fontSize: 16, fontWeight: '700', marginBottom: 6 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  meta: { fontSize: 13 },
  spentStrong: { color: '#F8FAFC', fontWeight: '600' },
  goalLabel: { color: '#8E979B' },
  percent: { color: '#E2E8F0', fontSize: 13, fontWeight: '600' },
  danger: { color: '#E05A5A' },
  track: { height: 7, backgroundColor: '#2E3538', borderRadius: 99, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: '#2BB673', borderRadius: 99 },
  fillDanger: { backgroundColor: '#E05A5A' },
});