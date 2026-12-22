import React, { useCallback, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { BhaatCounterCard } from '../../src/components/BhaatCounterCard';
import { CycleSummaryCard } from '../../src/components/CycleSummaryCard';
import { ParallelFundCard } from '../../src/components/ParallelFundCard';
import { TodayExpenseList } from '../../src/components/TodayExpenseList';
import {
  decrementBhaatDay,
  getBhaatCounter,
  incrementBhaatDay,
  resetBhaatCounter,
  setBhaatUnitPrice,
} from '../../src/db/counterService';
import {
  getExpensesByDate,
  getTotalSpentByTracker,
} from '../../src/db/expenseService';
import {
  createTracker,
  getActiveSalaryCycle,
  getParallelFunds,
} from '../../src/db/trackerService';
import { BhaatCounter, Expense, Tracker } from '../../src/types/models';
import { getLocalDateISO, getNextMonthCycleEndDate } from '../../src/utils/dateHelpers';

export default function HomeScreen() {
  const todayISO = getLocalDateISO();

  const [cycle, setCycle] = useState<Tracker | null>(null);
  const [cycleSpent, setCycleSpent] = useState(0);
  const [todayExpenses, setTodayExpenses] = useState<Expense[]>([]);
  const [funds, setFunds] = useState<{ tracker: Tracker; spent: number }[]>([]);
  const [counter, setCounter] = useState<BhaatCounter | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // New Salary Cycle Modal
  const [cycleModalVisible, setCycleModalVisible] = useState(false);
  const [salaryInput, setSalaryInput] = useState('');
  const [startDateInput, setStartDateInput] = useState(todayISO);

  const loadDashboard = useCallback(async () => {
    setRefreshing(true);
    try {
      const activeCycle = await getActiveSalaryCycle();
      setCycle(activeCycle);

      if (activeCycle) {
        const [spent, todays] = await Promise.all([
          getTotalSpentByTracker(activeCycle.id),
          getExpensesByDate(activeCycle.id, todayISO),
        ]);
        setCycleSpent(spent);
        setTodayExpenses(todays);
      } else {
        setCycleSpent(0);
        setTodayExpenses([]);
      }

      const fundList = await getParallelFunds();
      const fundWithSpent = await Promise.all(
        fundList.map(async (f) => ({
          tracker: f,
          spent: await getTotalSpentByTracker(f.id),
        }))
      );
      setFunds(fundWithSpent);

      const bhaat = await getBhaatCounter();
      setCounter(bhaat);
    } finally {
      setRefreshing(false);
    }
  }, [todayISO]);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const handleCreateCycle = async () => {
    const amount = parseFloat(salaryInput);
    if (Number.isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid amount', 'সঠিক স্যালারি অ্যামাউন্ট দিন।');
      return;
    }
    const cleanStart = startDateInput.trim() || todayISO;
    const endDate = getNextMonthCycleEndDate(cleanStart);

    await createTracker({
      name: 'Main Salary',
      type: 'cycle',
      budget_amount: amount,
      start_date: cleanStart,
      end_date: endDate,
    });
    setSalaryInput('');
    setCycleModalVisible(false);
    loadDashboard();
  };

  const confirmResetBhaat = async () => {
    const doReset = async () => {
      await resetBhaatCounter();
      loadDashboard();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Bhaat Counter রিসেট করবেন? (পেমেন্টের পর স্যালারি খরচে অ্যাড করতে ভুলবেন না)')) {
        await doReset();
      }
      return;
    }

    Alert.alert(
      'Reset Bhaat Counter?',
      'Counter 0 হয়ে যাবে। পেমেন্ট করলে Main Salary খরচে ম্যানুয়ালি অ্যাড করুন।',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: doReset },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={loadDashboard} tintColor="#10B981" />
      }
    >
      <CycleSummaryCard
        cycle={cycle}
        totalSpent={cycleSpent}
        onStartNewCycle={() => {
          setStartDateInput(todayISO);
          setCycleModalVisible(true);
        }}
      />

      <TodayExpenseList
        dateISO={todayISO}
        expenses={todayExpenses}
        onAddPress={() =>
          router.push({
            pathname: '/add-expense',
            params: cycle ? { trackerId: String(cycle.id) } : {},
          })
        }
        onViewDayDetail={() => {
          if (!cycle) return;
          router.push({
            pathname: '/day-detail/[date]',
            params: { date: todayISO, trackerId: String(cycle.id) },
          });
        }}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Charity & Parallel Funds</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/funds')}>
          <Text style={styles.link}>Manage</Text>
        </TouchableOpacity>
      </View>

      {funds.map(({ tracker, spent }) => (
        <ParallelFundCard
          key={tracker.id}
          fund={tracker}
          spent={spent}
          onPress={() =>
            router.push({
              pathname: '/add-expense',
              params: { trackerId: String(tracker.id) },
            })
          }
        />
      ))}

      {counter && (
        <>
          <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Bhaat Counter</Text>
          <BhaatCounterCard
            counter={counter}
            onIncrement={async () => {
              await incrementBhaatDay(todayISO);
              loadDashboard();
            }}
            onDecrement={async () => {
              await decrementBhaatDay();
              loadDashboard();
            }}
            onReset={confirmResetBhaat}
            onUpdateRate={async (rate) => {
              await setBhaatUnitPrice(rate);
              loadDashboard();
            }}
          />
        </>
      )}

      <Modal visible={cycleModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Start Salary Cycle</Text>
            <Text style={styles.modalHint}>
              Start date দিলে অটোমেটিক পরের মাসের একই তারিখ End Date হবে।
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Salary amount (e.g. 30000)"
              placeholderTextColor="#64748B"
              keyboardType="numeric"
              value={salaryInput}
              onChangeText={setSalaryInput}
            />
            <TextInput
              style={styles.input}
              placeholder="Start date (YYYY-MM-DD)"
              placeholderTextColor="#64748B"
              value={startDateInput}
              onChangeText={setStartDateInput}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setCycleModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateCycle}>
                <Text style={styles.saveText}>Save Cycle</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: { color: '#F8FAFC', fontSize: 15, fontWeight: '700' },
  link: { color: '#10B981', fontSize: 13, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: '#00000099',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalTitle: { color: '#F8FAFC', fontSize: 17, fontWeight: '700', marginBottom: 4 },
  modalHint: { color: '#94A3B8', fontSize: 12, marginBottom: 12 },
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
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#475569',
    alignItems: 'center',
  },
  cancelText: { color: '#CBD5E1', fontWeight: '600' },
  saveBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#10B981',
    alignItems: 'center',
  },
  saveText: { color: '#052E16', fontWeight: '700' },
});