import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { calculateBhaatTotal } from '../db/counterService';
import { BhaatCounter } from '../types/models';
import { formatBDT } from '../utils/currency';

interface Props {
  counter: BhaatCounter;
  onIncrement: () => void;
  onDecrement: () => void;
  onReset: () => void;
  onUpdateRate: (newRate: number) => void;
}

export function BhaatCounterCard({
  counter,
  onIncrement,
  onDecrement,
  onReset,
  onUpdateRate,
}: Props) {
  const [editingRate, setEditingRate] = useState(false);
  const [rateInput, setRateInput] = useState(String(counter.unit_price));
  const totalDue = calculateBhaatTotal(counter);

  const handleSaveRate = () => {
    const parsed = parseFloat(rateInput);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onUpdateRate(parsed);
    }
    setEditingRate(false);
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{counter.name}</Text>
          <Text style={styles.subtitle}>Meal Tracker</Text>
        </View>
        <TouchableOpacity
          style={styles.rateBadge}
          onPress={() => {
            setRateInput(String(counter.unit_price));
            setEditingRate((prev) => !prev);
          }}
        >
          <Text style={styles.rateLink}>
            {editingRate ? 'Cancel' : `Rate: ${counter.unit_price} BDT  ✎`}
          </Text>
        </TouchableOpacity>
      </View>

      {editingRate && (
        <View style={styles.rateEditor}>
          <TextInput
            style={styles.rateInput}
            value={rateInput}
            onChangeText={setRateInput}
            keyboardType="numeric"
            placeholder="Daily rate"
            placeholderTextColor="#64748B"
          />
          <TouchableOpacity style={styles.saveRateBtn} onPress={handleSaveRate}>
            <Text style={styles.saveRateText}>Save</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.summaryText}>
        {counter.total_count} Days • {formatBDT(totalDue)} ({counter.unit_price}/day)
      </Text>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.plusBtn} onPress={onIncrement}>
          <Text style={styles.plusBtnText}>+1 Day</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.minusBtn, counter.total_count === 0 && styles.disabledBtn]}
          onPress={onDecrement}
          disabled={counter.total_count === 0}
        >
          <Text style={styles.minusBtnText}>-1</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
          <Text style={styles.resetBtnText}>Reset</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C2224',
    borderRadius: 18,
    padding: 16,
    marginTop: 6,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  title: { color: '#F8FAFC', fontSize: 16, fontWeight: '700' },
  subtitle: { color: '#E2E8F0', fontSize: 14, fontWeight: '600', marginTop: 2 },
  rateBadge: {
    backgroundColor: '#2BB67322',
    borderColor: '#2BB673',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  rateLink: { color: '#2BB673', fontSize: 12, fontWeight: '600' },
  rateEditor: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  rateInput: {
    flex: 1,
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  saveRateBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
  },
  saveRateText: { color: '#052E16', fontWeight: '700', fontSize: 13 },
  summaryText: { color: '#F8FAFC', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  noteText: { color: '#94A3B8', fontSize: 11, marginBottom: 14 },
  btnRow: { flexDirection: 'row', gap: 8 },
  plusBtn: {
    flex: 2,
    backgroundColor: '#10B981',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  plusBtnText: { color: '#052E16', fontSize: 14, fontWeight: '700' },
  minusBtn: {
    flex: 1,
    backgroundColor: '#334155',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  minusBtnText: { color: '#F8FAFC', fontSize: 14, fontWeight: '700' },
  resetBtn: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  resetBtnText: { color: '#F87171', fontSize: 14, fontWeight: '700' },
  disabledBtn: { opacity: 0.4 },
});