# BaonBuddy (v1.8.1)

An offline-first mobile allowance and savings tracker built for students. All data stays locally on the device with no account or internet connection required.

Built with AI assistance.

## Features
- **Welcome setup**: Set your name and daily allowance (baon), or load sample data.
- **Dashboard**: View daily allowance, spent today, remaining balance, total savings, weekly spending chart, and category breakdown.
- **Add Expense**: Log expenses with amount, category, note, and date, plus quick-add amounts and a live remaining balance preview.
- **Savings Goals**: Create goals with target amounts and deadlines, log savings from today's allowance or other money, and track saving streaks.
- **Activity**: Browse grouped expense history with category filters and tap any entry to edit or delete (with undo).
- **Customization**: Light, dark, or system appearance with 5 color themes (Rose, Emerald, Ocean, Grape, Sunset).

## Tech Stack
- React Native + Expo (SDK 58)
- TypeScript
- React Navigation (Bottom Tabs)
- AsyncStorage (local device persistence)
- Plus Jakarta Sans (`@expo-google-fonts/plus-jakarta-sans`), Ionicons, `expo-linear-gradient`, `expo-blur`, `expo-haptics`, `react-native-svg`
- Jest + `jest-expo` for unit tests

## How to Run
1. Install Node.js LTS.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npm start
   ```
   Scan the QR code with Expo Go (Android) or Camera (iOS), or run in the browser:
   ```bash
   npm run web
   ```
4. Run checks:
   ```bash
   npm test
   npm run typecheck
   npm run lint
   ```
