/** Pure app logic: no React or device APIs here, so it is easy to test. */
import { CATEGORY_KEYS, CategoryKey } from './types';
import { addDays, dayKey, round2, uid } from './utils';

export type Expense = { id: string; amount: number; category: CategoryKey; note: string; date: string };
export type Goal = { id: string; name: string; emoji: string; target: number; saved: number; targetDate: string; createdAt: string };
/** `fromBaon`: true when the money came out of that day's baon (so it lowers what is left to spend). */
export type SavingsEntry = { id: string; goalId: string; amount: number; date: string; fromBaon: boolean };
export type Profile = { name: string; dailyBaon: number };

export type State = {
  loaded: boolean;
  profile: Profile | null;
  expenses: Expense[];
  goals: Goal[];
  savings: SavingsEntry[];
};

export type Action =
  | { type: 'load'; state: Partial<State> }
  | { type: 'setProfile'; name: string; dailyBaon: number }
  | { type: 'addExpense'; expense: Omit<Expense, 'id'> }
  | { type: 'updateExpense'; id: string; patch: Partial<Omit<Expense, 'id'>> }
  | { type: 'restoreExpense'; expense: Expense }
  | { type: 'deleteExpense'; id: string }
  | { type: 'addGoal'; goal: Omit<Goal, 'id' | 'saved' | 'createdAt'> }
  | { type: 'deleteGoal'; id: string }
  | { type: 'addSavings'; goalId: string; amount: number; fromBaon?: boolean }
  | { type: 'loadSample' }
  | { type: 'reset' };

export const STORAGE_VERSION = 1;
export const emptyState: State = { loaded: false, profile: null, expenses: [], goals: [], savings: [] };

const newestFirst = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date);

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'load':
      return { ...state, ...action.state, loaded: true };
    case 'setProfile':
      return { ...state, profile: { name: action.name, dailyBaon: round2(action.dailyBaon) } };
    case 'addExpense':
      return { ...state, expenses: [{ ...action.expense, amount: round2(action.expense.amount), id: uid() }, ...state.expenses].sort(newestFirst) };
    case 'updateExpense':
      return {
        ...state,
        expenses: state.expenses
          .map((e) => (e.id === action.id ? { ...e, ...action.patch, amount: round2(action.patch.amount ?? e.amount) } : e))
          .sort(newestFirst),
      };
    case 'restoreExpense':
      if (state.expenses.some((e) => e.id === action.expense.id)) return state;
      return { ...state, expenses: [action.expense, ...state.expenses].sort(newestFirst) };
    case 'deleteExpense':
      return { ...state, expenses: state.expenses.filter((e) => e.id !== action.id) };
    case 'addGoal':
      return { ...state, goals: [...state.goals, { ...action.goal, target: round2(action.goal.target), id: uid(), saved: 0, createdAt: new Date().toISOString() }] };
    case 'deleteGoal':
      return { ...state, goals: state.goals.filter((g) => g.id !== action.id), savings: state.savings.filter((s) => s.goalId !== action.id) };
    case 'addSavings': {
      const amount = round2(action.amount);
      if (!(amount > 0) || !state.goals.some((g) => g.id === action.goalId)) return state;
      return {
        ...state,
        goals: state.goals.map((g) => (g.id === action.goalId ? { ...g, saved: round2(g.saved + amount) } : g)),
        savings: [{ id: uid(), goalId: action.goalId, amount, date: new Date().toISOString(), fromBaon: !!action.fromBaon }, ...state.savings],
      };
    }
    case 'loadSample':
      return { ...state, ...sampleData(new Date()) };
    case 'reset':
      return { ...emptyState, loaded: true };
  }
}

const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && isFinite(v);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const validDate = (v: unknown): v is string => isStr(v) && !isNaN(new Date(v).getTime());

/** Turns whatever was saved on the device into safe state. Bad or missing entries are dropped instead of crashing the app. */
export function hydrate(raw: unknown): Partial<State> {
  if (!isObj(raw)) return {};
  const arr = (v: unknown) => (Array.isArray(v) ? v.filter(isObj) : []);
  const p = raw.profile;
  const profile = isObj(p) && isStr(p.name) && isNum(p.dailyBaon) && p.dailyBaon > 0 ? { name: p.name, dailyBaon: p.dailyBaon } : null;
  const expenses = arr(raw.expenses)
    .filter((e) => isStr(e.id) && isNum(e.amount) && e.amount > 0 && validDate(e.date) && CATEGORY_KEYS.includes(e.category as CategoryKey))
    .map((e) => ({ id: e.id as string, amount: e.amount as number, category: e.category as CategoryKey, note: isStr(e.note) ? e.note : '', date: e.date as string }))
    .sort(newestFirst);
  const goals = arr(raw.goals)
    .filter((g) => isStr(g.id) && isStr(g.name) && isNum(g.target) && g.target > 0 && validDate(g.targetDate))
    .map((g) => ({
      id: g.id as string,
      name: g.name as string,
      emoji: isStr(g.emoji) ? g.emoji : '🎯',
      target: g.target as number,
      saved: isNum(g.saved) && g.saved > 0 ? g.saved : 0,
      targetDate: g.targetDate as string,
      createdAt: validDate(g.createdAt) ? g.createdAt : new Date().toISOString(),
    }));
  const goalIds = new Set(goals.map((g) => g.id));
  const savings = arr(raw.savings)
    .filter((s) => isStr(s.id) && isStr(s.goalId) && goalIds.has(s.goalId) && isNum(s.amount) && s.amount > 0 && validDate(s.date))
    .map((s) => ({ id: s.id as string, goalId: s.goalId as string, amount: s.amount as number, date: s.date as string, fromBaon: s.fromBaon === true }));
  return { profile, expenses, goals, savings };
}

export function computeStats(state: State, now: Date = new Date()) {
  const baon = state.profile?.dailyBaon ?? 0;
  const today = dayKey(now);
  const todays = state.expenses.filter((e) => dayKey(e.date) === today);
  const spentToday = round2(todays.reduce((s, e) => s + e.amount, 0));

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(now, i - 6);
    const k = dayKey(d);
    const total = round2(state.expenses.filter((e) => dayKey(e.date) === k).reduce((s, e) => s + e.amount, 0));
    return { date: d, key: k, total };
  });
  const weekKeys = new Set(week.map((w) => w.key));
  const weekExpenses = state.expenses.filter((e) => weekKeys.has(dayKey(e.date)));
  const byCategory: Partial<Record<CategoryKey, number>> = {};
  weekExpenses.forEach((e) => (byCategory[e.category] = round2((byCategory[e.category] ?? 0) + e.amount)));

  const totalSaved = round2(state.goals.reduce((s, g) => s + g.saved, 0));
  // Savings taken out of today's baon count against today's budget, just like spending.
  const savedFromBaonToday = round2(state.savings.filter((x) => x.fromBaon && dayKey(x.date) === today).reduce((s, x) => s + x.amount, 0));
  const usedToday = round2(spentToday + savedFromBaonToday);

  // streak: consecutive days (ending today or yesterday) with at least one savings entry
  const savedDays = new Set(state.savings.map((s) => dayKey(s.date)));
  let streak = 0;
  let cursor = new Date(now);
  if (!savedDays.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  while (savedDays.has(dayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  // most frequent expenses, for quick add
  const freq: Record<string, { note: string; category: CategoryKey; amount: number; count: number }> = {};
  state.expenses.forEach((e) => {
    if (!e.note) return;
    const k = `${e.note.toLowerCase()}|${e.category}`;
    freq[k] = freq[k] ?? { note: e.note, category: e.category, amount: e.amount, count: 0 };
    freq[k].count++;
  });
  const quick = Object.values(freq)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return {
    baon,
    todays,
    spentToday,
    savedFromBaonToday,
    usedToday,
    left: round2(baon - usedToday),
    week,
    byCategory,
    weekTotal: round2(weekExpenses.reduce((s, e) => s + e.amount, 0)),
    totalSaved,
    streak,
    savedToday: savedDays.has(today),
    quick,
  };
}

/** Demo data so the app looks alive (optional, from Welcome / Settings). */
export function sampleData(now: Date): Pick<State, 'expenses' | 'goals' | 'savings'> {
  const at = (daysAgo: number, h: number, m: number) => {
    const d = addDays(now, -daysAgo);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  const expenses: Expense[] = [];
  const pattern: [CategoryKey, string, number, number, number][] = [
    ['transport', 'Jeep fare', 26, 7, 30],
    ['school', 'Printing – handouts', 35, 9, 45],
    ['food', 'Lunch – carinderia', 75, 12, 10],
    ['food', 'Merienda', 44, 15, 20],
  ];
  for (let d = 6; d >= 1; d--) {
    pattern.forEach(([category, note, amt, h, m], i) => {
      if ((d + i) % 5 === 0) return;
      const jitter = Math.round(((d * 7 + i * 3) % 20) - 8);
      expenses.push({ id: uid(), category, note, amount: Math.max(10, amt + jitter), date: at(d, h, m) });
    });
  }
  pattern.forEach(([category, note, amount, h, m]) => {
    const d = new Date(now);
    d.setHours(h, m, 0, 0);
    if (d <= now) expenses.push({ id: uid(), category, note, amount, date: d.toISOString() });
  });
  expenses.sort(newestFirst);

  const mk = (name: string, emoji: string, target: number, saved: number, monthsAhead: number): Goal => {
    const t = new Date(now.getFullYear(), now.getMonth() + monthsAhead, 1);
    return { id: uid(), name, emoji, target, saved, targetDate: t.toISOString(), createdAt: now.toISOString() };
  };
  const goals = [mk('New phone', '📱', 8000, 3600, 4), mk('Tuition misc.', '🎓', 2500, 1800, 2), mk('Christmas gifts', '🎁', 1500, 600, 1)];
  const savings: SavingsEntry[] = [];
  for (let d = 6; d >= 0; d--) savings.push({ id: uid(), goalId: goals[d % 3].id, amount: 20 + (d % 3) * 10, date: at(d, d === 0 ? 0 : 18, 0), fromBaon: false });
  return { expenses, goals, savings };
}
