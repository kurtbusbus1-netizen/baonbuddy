import { computeStats, emptyState, hydrate, reducer, State } from '../logic';
import { ACCENTS, makeTheme } from '../theme';
import { amountError, cleanAmount, parseAmount } from '../utils';

const base: State = { ...emptyState, loaded: true, profile: { name: 'Kurt', dailyBaon: 250 } };
const noon = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d;
};

describe('reducer', () => {
  it('adds, updates, deletes and restores an expense', () => {
    let s = reducer(base, { type: 'addExpense', expense: { amount: 75.004, category: 'food', note: 'Lunch', date: noon().toISOString() } });
    expect(s.expenses).toHaveLength(1);
    expect(s.expenses[0].amount).toBe(75);
    const e = s.expenses[0];
    s = reducer(s, { type: 'updateExpense', id: e.id, patch: { amount: 80, category: 'fun' } });
    expect(s.expenses[0]).toMatchObject({ amount: 80, category: 'fun', note: 'Lunch' });
    s = reducer(s, { type: 'deleteExpense', id: e.id });
    expect(s.expenses).toHaveLength(0);
    s = reducer(s, { type: 'restoreExpense', expense: e });
    s = reducer(s, { type: 'restoreExpense', expense: e });
    expect(s.expenses).toHaveLength(1);
  });

  it('keeps expenses sorted newest first, even when backdated', () => {
    const y = new Date(noon().getTime() - 86400000).toISOString();
    let s = reducer(base, { type: 'addExpense', expense: { amount: 10, category: 'food', note: 'today', date: noon().toISOString() } });
    s = reducer(s, { type: 'addExpense', expense: { amount: 20, category: 'food', note: 'yesterday', date: y } });
    expect(s.expenses.map((x) => x.note)).toEqual(['today', 'yesterday']);
  });

  it('adds savings to a goal and removes history with the goal', () => {
    let s = reducer(base, { type: 'addGoal', goal: { name: 'Phone', emoji: '📱', target: 1000, targetDate: new Date().toISOString() } });
    const id = s.goals[0].id;
    s = reducer(s, { type: 'addSavings', goalId: id, amount: 50 });
    s = reducer(s, { type: 'addSavings', goalId: id, amount: -5 });
    s = reducer(s, { type: 'addSavings', goalId: 'missing', amount: 5 });
    expect(s.goals[0].saved).toBe(50);
    expect(s.savings).toHaveLength(1);
    s = reducer(s, { type: 'deleteGoal', id });
    expect(s.goals).toHaveLength(0);
    expect(s.savings).toHaveLength(0);
  });
});

describe('computeStats', () => {
  it('computes today, left to spend and streak', () => {
    const now = noon();
    let s = reducer(base, { type: 'addExpense', expense: { amount: 180, category: 'food', note: 'a', date: now.toISOString() } });
    s = reducer(s, { type: 'addGoal', goal: { name: 'G', emoji: '🎯', target: 500, targetDate: now.toISOString() } });
    s = reducer(s, { type: 'addSavings', goalId: s.goals[0].id, amount: 20 });
    const st = computeStats(s, new Date());
    expect(st.spentToday).toBe(180);
    expect(st.left).toBe(70);
    expect(st.week).toHaveLength(7);
    expect(st.week[6].total).toBe(180);
    expect(st.byCategory.food).toBe(180);
    expect(st.totalSaved).toBe(20);
    expect(st.streak).toBe(1);
    expect(st.savedToday).toBe(true);
  });

  it('avoids floating point drift', () => {
    let s = base;
    for (const a of [0.1, 0.2]) s = reducer(s, { type: 'addExpense', expense: { amount: a, category: 'other', note: '', date: noon().toISOString() } });
    expect(computeStats(s).spentToday).toBe(0.3);
  });
});

describe('savings source', () => {
  it('deducts from today\'s baon only when the savings came from baon', () => {
    let s = reducer(base, { type: 'addExpense', expense: { amount: 100, category: 'food', note: 'a', date: noon().toISOString() } });
    s = reducer(s, { type: 'addGoal', goal: { name: 'G', emoji: '🎯', target: 500, targetDate: noon().toISOString() } });
    const id = s.goals[0].id;
    s = reducer(s, { type: 'addSavings', goalId: id, amount: 50, fromBaon: true });
    let st = computeStats(s, new Date());
    expect(st.savedFromBaonToday).toBe(50);
    expect(st.usedToday).toBe(150);
    expect(st.left).toBe(100);
    s = reducer(s, { type: 'addSavings', goalId: id, amount: 200, fromBaon: false });
    st = computeStats(s, new Date());
    expect(st.left).toBe(100);
    expect(st.totalSaved).toBe(250);
    expect(st.spentToday).toBe(100);
  });

  it('treats old saved entries without a source as other money', () => {
    const g = { id: 'g', name: 'G', target: 100, targetDate: new Date().toISOString() };
    const out = hydrate({ goals: [g], savings: [{ id: 's', goalId: 'g', amount: 5, date: new Date().toISOString() }] });
    expect(out.savings?.[0].fromBaon).toBe(false);
  });
});

describe('hydrate', () => {
  it('drops damaged entries instead of crashing', () => {
    const out = hydrate({
      profile: { name: 'Kurt', dailyBaon: 250 },
      expenses: [{ id: '1', amount: 10, category: 'food', note: 'ok', date: new Date().toISOString() }, { id: '2', amount: 'x' }, null, { id: '3', amount: 5, category: 'nope', date: 'bad' }],
      goals: 'oops',
      savings: [{ id: 's', goalId: 'ghost', amount: 5, date: new Date().toISOString() }],
    });
    expect(out.expenses).toHaveLength(1);
    expect(out.goals).toEqual([]);
    expect(out.savings).toEqual([]);
    expect(hydrate('garbage')).toEqual({});
    expect(hydrate({ profile: { name: 'x', dailyBaon: 0 } }).profile).toBeNull();
  });
});

describe('amount helpers', () => {
  it('cleans typed input', () => {
    expect(cleanAmount('12a.3.45')).toBe('12.34');
    expect(cleanAmount('007')).toBe('7');
    expect(cleanAmount('1,5')).toBe('1.5');
    expect(cleanAmount('0.50')).toBe('0.50');
  });
  it('parses and validates', () => {
    expect(parseAmount('75.50')).toBe(75.5);
    expect(parseAmount('')).toBe(0);
    expect(amountError(0)).toBeTruthy();
    expect(amountError(2_000_000)).toBeTruthy();
    expect(amountError(50)).toBeNull();
  });
});

describe('themes', () => {
  it('every accent builds a complete light and dark palette', () => {
    const keys = Object.keys(makeTheme(false, 'emerald').colors).sort();
    for (const a of ACCENTS) {
      for (const dark of [false, true]) {
        const t = makeTheme(dark, a.key);
        expect(Object.keys(t.colors).sort()).toEqual(keys);
        expect(Object.values(t.colors).every((v) => v !== undefined && v !== '')).toBe(true);
        expect(t.gradients.hero.length).toBeGreaterThanOrEqual(2);
      }
    }
    expect(makeTheme(false, 'nope' as never).accent).toBe('rose');
    expect(makeTheme(true, 'rose').colors.bg).toBe('#0A0B0E');
    expect(makeTheme(true, 'ocean').glow.color).not.toBe(makeTheme(true, 'rose').glow.color);
    expect(makeTheme(false, 'ocean').colors.bg).toBe('#F4F4F7');
  });
});
