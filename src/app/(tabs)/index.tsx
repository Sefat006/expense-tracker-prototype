import React, { useCallback, useState } from 'react';
import {
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CycleSummaryCard } from '@/components/CycleSummaryCard';
import { TodayExpenseList } from '@/components/TodayExpenseList';
import { ParallelFundCard } from '@/components/ParallelFundCard';
import { BhaatCounterCard } from '@/components/BhaatCounterCard';
import {
  createTracker,
  getActiveSalaryCycle,
  getParallelFunds,
} from '@/db/trackerService';
import { getExpensesByDate, getTotalSpentByTracker } from '@/db/expenseService';
import {
  decrementBhaatDay,
  getBhaatCounter,
  incrementBhaatDay,
  resetBhaatCounter,
  setBhaatUnitPrice,
} from '@/db/counterService';
import { BhaatCounter, Expense, Tracker } from '@/types/models';
import { formatShortDate, getLocalDateISO } from '@/utils/dateHelpers';

interface FundWithSpent {
  fund: Tracker;
  spent: number;
}

function formatHeaderDate(): string {
  const now = new Date();
  const short = formatShortDate(getLocalDateISO());
  const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
  return `${short}, ${weekday}`;
}

export default function HomeScreen() {
  const todayISO = getLocalDateISO();
  const [cycle, setCycle] = useState<Tracker | null>(null);
  const [cycleSpent, setCycleSpent] = useState(0);
  const [todayExpenses, setTodayExpenses] = useState<Expense[]>([]);
  const [funds, setFunds] = useState<FundWithSpent[]>([]);
  const [counter, setCounter] = useState<BhaatCounter | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [cycleModalVisible, setCycleModalVisible] = useState(false);
  const [cycleName, setCycleName] = useState('Main Salary Cycle');
  const [salaryAmount, setSalaryAmount] = useState('');

  const loadData = useCallback(async () => {
    const active = await getActiveSalaryCycle();
    setCycle(active);

    if (active) {
      const [spent, todayList] = await Promise.all([
        getTotalSpentByTracker(active.id),
        getExpensesByDate(active.id, todayISO),
      ]);
      setCycleSpent(spent);
      setTodayExpenses(todayList);
    } else {
      setCycleSpent(0);
      setTodayExpenses([]);
    }

    const fundList = await getParallelFunds();
    const fundEntries = await Promise.all(
      fundList.map(async (fund) => ({
        fund,
        spent: await getTotalSpentByTracker(fund.id),
      }))
    );
    setFunds(fundEntries);

    const bhaat = await getBhaatCounter();
    setCounter(bhaat);
  }, [todayISO]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCreateCycle = async () => {
    const amount = parseFloat(salaryAmount);
    if (Number.isNaN(amount) || amount <= 0) return;

    await createTracker({
      name: cycleName.trim() || 'Main Salary Cycle',
      type: 'cycle',
      budget_amount: amount,
      start_date: todayISO,
    });
    setSalaryAmount('');
    setCycleModalVisible(false);
    await loadData();
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2BB673" />
        }
      >
        <View style={styles.topHeader}>
          <Text style={styles.headerDate}>{formatHeaderDate()}</Text>
          <TouchableOpacity
            style={styles.profileBtn}
            onPress={() => router.push('/(tabs)/backup')}
            activeOpacity={0.8}
          >
            <Ionicons name="person" size={18} color="#0B0F0E" />
          </TouchableOpacity>
        </View>

        <CycleSummaryCard
          cycle={cycle}
          totalSpent={cycleSpent}
          onStartNewCycle={() => setCycleModalVisible(true)}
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

        {funds.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>Parallel Funds</Text>
            {funds.map(({ fund, spent }) => (
              <ParallelFundCard
                key={fund.id}
                fund={fund}
                spent={spent}
                onPress={() =>
                  router.push({
                    pathname: '/add-expense',
                    params: { trackerId: String(fund.id) },
                  })
                }
              />
            ))}
          </View>
        )}

        {counter && (
          <BhaatCounterCard
            counter={counter}
            onIncrement={async () => {
              await incrementBhaatDay();
              await loadData();
            }}
            onDecrement={async () => {
              await decrementBhaatDay();
              await loadData();
            }}
            onReset={async () => {
              await resetBhaatCounter();
              await loadData();
            }}
            onUpdateRate={async (newRate) => {
              await setBhaatUnitPrice(newRate);
              await loadData();
            }}
          />
        )}
      </ScrollView>

      <Modal visible={cycleModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Start Salary Cycle</Text>
            <Text style={styles.modalSub}>
              আজকের তারিখ ({formatShortDate(todayISO)}) থেকে পরের মাসের একই তারিখ পর্যন্ত হিসাব হবে।
            </Text>

            <TextInput
              style={styles.input}
              value={cycleName}
              onChangeText={setCycleName}
              placeholder="Cycle name"
              placeholderTextColor="#64748B"
            />

            <TextInput
              style={styles.input}
              value={salaryAmount}
              onChangeText={setSalaryAmount}
              keyboardType="numeric"
              placeholder="Salary amount (BDT)"
              placeholderTextColor="#64748B"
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B0F0E' },
  content: { padding: 16, paddingTop: 20, paddingBottom: 32 },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerDate: { color: '#F8FAFC', fontSize: 18, fontWeight: '600' },
  profileBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2BB673',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { marginBottom: 12 },
  sectionHeader: { color: '#F8FAFC', fontSize: 16, fontWeight: '700', marginBottom: 10 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#1C2224',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#2E3538',
  },
  modalTitle: { color: '#F8FAFC', fontSize: 17, fontWeight: '700', marginBottom: 6 },
  modalSub: { color: '#8E979B', fontSize: 13, marginBottom: 14, lineHeight: 18 },
  input: {
    backgroundColor: '#0B0F0E',
    borderWidth: 1,
    borderColor: '#2E3538',
    borderRadius: 10,
    color: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 },
  cancelBtn: { paddingHorizontal: 14, paddingVertical: 10 },
  cancelText: { color: '#8E979B', fontWeight: '600' },
  saveBtn: {
    backgroundColor: '#2BB673',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveText: { color: '#0B0F0E', fontWeight: '700' },
});
