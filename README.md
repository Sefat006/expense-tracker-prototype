# Offline Expense Tracker (Prototype)

A lightweight, offline-first personal finance mobile application built with **React Native**, **Expo Router**, and **SQLite** for Android. Designed for completely local usage without requiring cloud deployment or an internet connection.

## Features

- **Custom Salary Cycles:** Track income and spending across custom date cycles (e.g., the 20th of the current month to the 20th of the next month) with automatic end-date calculation and remaining balance progress indicators.
- **Daily Expense Tracking:** Log individual expenses with title, amount, date, and optional notes, with real-time daily totals.
- **Actual Daily History (Not Averages):** Review past and active cycles grouped by date (`SUM` per day) and drill down into any specific day to inspect or delete entries.
- **Parallel Reserve Funds:** Manage independent reserve funds alongside your main salary cycle (pre-seeded with a **Charity Fund**, plus the ability to add/remove custom funds).
- **Standalone Bhaat / Meal Counter:** An independent counter decoupled from the main salary cycle. Includes `+1 Day`, `-1` (undo), editable daily unit rate, real-time total calculation, and one-tap reset.
- **Offline Backup & Restore:** Export and import application data in JSON format for safe local backups.
- **Web Preview Support:** Includes a platform-aware storage adapter (`localStorage`) and a mobile frame wrapper so the prototype can be previewed cleanly in a browser while running native SQLite on Android.

## Tech Stack

- **Framework:** React Native (Expo + Expo Router)
- **Language:** TypeScript
- **Local Database:** `expo-sqlite` (Android/iOS) with `localStorage` fallback for web preview
- **UI & Icons:** React Native StyleSheet, `@expo/vector-icons`

## Project Structure

```text
src/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Bottom tab navigation
│   │   ├── index.tsx          # Home dashboard (Cycle, Today, Funds, Bhaat Counter)
│   │   ├── history.tsx        # Cycle-based daily expense summaries
│   │   ├── funds.tsx          # Charity & parallel reserve funds management
│   │   └── backup.tsx         # JSON export/import screen
│   ├── add-expense.tsx        # Modal form for adding expenses
│   ├── day-detail/[date].tsx  # Detailed list of expenses for a specific date
│   └── _layout.tsx            # Root layout & database initialization
├── components/
│   ├── WebPhoneFrame.tsx      # 9:16 mobile frame wrapper for web preview
│   ├── CycleSummaryCard.tsx
│   ├── TodayExpenseList.tsx
│   ├── ParallelFundCard.tsx
│   └── BhaatCounterCard.tsx
├── db/
│   ├── database.native.ts     # SQLite schema & connection (Android/iOS)
│   ├── database.web.ts        # Web preview adapter initialization
│   ├── webStorageAdapter.ts   # localStorage persistence for web
│   ├── trackerService.ts      # CRUD for salary cycles & parallel funds
│   ├── expenseService.ts      # Expense logging & daily aggregation queries
│   └── counterService.ts      # Standalone Bhaat Counter operations
├── types/
│   └── models.ts              # Shared TypeScript interfaces
└── utils/
    ├── dateHelpers.ts         # Custom cycle end-date & formatting utilities
    └── currency.ts            # BDT formatting utility
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm (or yarn)
- Expo Go app on your Android/iOS device (optional, for mobile testing)

### Installation

```bash
git clone <your-repo-url>
cd expense-tracker-prototype
npm install
```

### Running the App

- **Web Preview:**
  ```bash
  npx expo start --web --clear
  ```
- **Android / Expo Go:**
  ```bash
  npx expo start
  ```
  Scan the QR code with the **Expo Go** app on your phone, or press `a` to open in an Android emulator.

### Scripts

- `npm run lint` — Run Expo ESLint checks
- `npx tsc --noEmit` — Run TypeScript typechecking

## License

This project is licensed under the terms of the [LICENSE](LICENSE) file.
"# expense-tracker-prototype" 
