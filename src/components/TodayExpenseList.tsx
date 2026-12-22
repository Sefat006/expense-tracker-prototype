import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Expense } from '../types/models';
import { formatBDT } from '../utils/currency';
import { formatShortDate } from '../utils/dateHelpers';

interface Props {
  dateISO: string;
  expenses: Expense[];
  onAddPress: () => void;
  onViewDayDetail: () => void;
}

function formatTimeLabel(createdAt?: string): string {
  if (!createdAt) return '';
  const d = new Date(createdAt.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function TodayExpenseList({
  dateISO,
  expenses,
  onAddPress,
  onViewDayDetail,
}: Props) {
  const todayTotal = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Today: {formatShortDate(dateISO)}</Text>
        <TouchableOpacity onPress={onAddPress} style={styles.addChip}>
          <Text style={styles.addChipText}>+ Add Expense</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onViewDayDetail}>
        {expenses.length === 0 ? (
          <Text style={styles.emptyText}>আজকে এখনো কোনো খরচ যোগ করা হয়নি।</Text>
        ) : (
          expenses.slice(0, 4).map((item) => (
            <View key={item.id} style={styles.row}>
              <View style={styles.leftRow}>
                <Ionicons name="bag-outline" size={18} color="#2BB673" style={styles.icon} />
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {item.title}
                </Text>
              </View>
              <View style={styles.rightRow}>
                <Text style={styles.itemAmount}>-{formatBDT(item.amount)}</Text>
                <Text style={styles.itemTime}>{formatTimeLabel(item.created_at)}</Text>
              </View>
            </View>
          ))
        )}

        <View style={styles.footerRow}>
          <Text style={styles.viewAllText}>
            {expenses.length > 0 ? 'Tap for details' : ''}
          </Text>
          <Text style={styles.totalText}>{formatBDT(todayTotal)} Spent</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 18 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { color: '#2BB673', fontSize: 16, fontWeight: '700' },
  addChip: {
    backgroundColor: '#2BB67322',
    borderColor: '#2BB673',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  addChipText: { color: '#2BB673', fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: '#1C2224',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262E31',
  },
  emptyText: { color: '#8E979B', fontSize: 13, paddingVertical: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  leftRow: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 },
  icon: { marginRight: 10 },
  itemTitle: { color: '#F1F5F9', fontSize: 15, fontWeight: '500', flex: 1 },
  rightRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  itemAmount: { color: '#E05A5A', fontSize: 14, fontWeight: '600' },
  itemTime: { color: '#2BB673', fontSize: 13, fontWeight: '500', minWidth: 58, textAlign: 'right' },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#262E31',
  },
  viewAllText: { color: '#8E979B', fontSize: 11 },
  totalText: { color: '#F8FAFC', fontSize: 14, fontWeight: '600' },
});