import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Tracker } from '../types/models';
import { formatBDT } from '../utils/currency';
import { formatShortDate } from '../utils/dateHelpers';

interface Props {
  cycle: Tracker | null;
  totalSpent: number;
  onStartNewCycle: () => void;
}

export function CycleSummaryCard({ cycle, totalSpent, onStartNewCycle }: Props) {
  if (!cycle) {
    return (
      <View style={styles.card}>
        <Text style={styles.emptyTitle}>No Active Salary Cycle</Text>
        <Text style={styles.emptySub}>
          আজকের তারিখ থেকে পরের মাসের একই তারিখ পর্যন্ত নতুন স্যালারি সাইকেল শুরু করুন।
        </Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={onStartNewCycle}>
          <Text style={styles.primaryBtnText}>+ Start Salary Cycle</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const remaining = cycle.budget_amount - totalSpent;
  const isOverspent = remaining < 0;
  const ratio =
    cycle.budget_amount > 0
      ? Math.min(100, Math.round((totalSpent / cycle.budget_amount) * 100))
      : 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>
          {cycle.name} ({formatShortDate(cycle.start_date)} - {formatShortDate(cycle.end_date)})
        </Text>
        <TouchableOpacity onPress={onStartNewCycle}>
          <Text style={styles.linkText}>New Cycle</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View>
          <Text style={styles.label}>Balance</Text>
          <Text style={styles.balanceValue}>{formatBDT(cycle.budget_amount)}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.label}>Spent</Text>
          <Text style={styles.spentValue}>{formatBDT(totalSpent)}</Text>
        </View>
      </View>

      <View style={styles.remainingRow}>
        <Text style={styles.remainingLabel}>Remaining</Text>
        <Text style={[styles.remainingValue, isOverspent && styles.dangerText]}>
          {formatBDT(remaining)}
        </Text>
      </View>

      <View style={styles.progressRow}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${ratio}%` },
              isOverspent && styles.progressDanger,
            ]}
          />
        </View>
        <Text style={[styles.percentText, isOverspent && styles.dangerText]}>
          {isOverspent ? 'Over' : `${ratio}%`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C2224',
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#262E31',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { color: '#F1F5F9', fontSize: 14, fontWeight: '600', flex: 1, marginRight: 8 },
  linkText: { color: '#2BB673', fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  label: { color: '#8E979B', fontSize: 12, marginBottom: 4 },
  balanceValue: { color: '#2BB673', fontSize: 22, fontWeight: '700' },
  spentValue: { color: '#F8FAFC', fontSize: 22, fontWeight: '700' },
  remainingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  remainingLabel: { color: '#E2E8F0', fontSize: 14, fontWeight: '500' },
  remainingValue: { color: '#F8FAFC', fontSize: 15, fontWeight: '600' },
  dangerText: { color: '#E05A5A' },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    flex: 1,
    height: 7,
    backgroundColor: '#2E3538',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#2BB673', borderRadius: 99 },
  progressDanger: { backgroundColor: '#E05A5A' },
  percentText: { color: '#E2E8F0', fontSize: 13, fontWeight: '600', minWidth: 34, textAlign: 'right' },
  emptyTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '700', marginBottom: 6 },
  emptySub: { color: '#8E979B', fontSize: 13, marginBottom: 14, lineHeight: 18 },
  primaryBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#052E16', fontSize: 14, fontWeight: '700' },
});