import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Expense, useStore } from '../store';
import { CategoryKey, categoryOf } from '../theme';
import { amountError, cleanAmount, parseAmount, peso } from '../utils';
import { CategoryGrid } from './CategoryGrid';
import { Button, Field, Label, Muted, Sheet, showToast, tap } from './ui';

let open: ((e: Expense) => void) | null = null;

/** Opens the edit sheet for an expense from anywhere in the app. */
export function openExpenseEditor(e: Expense) {
  open?.(e);
}

export function ExpenseEditorHost() {
  const { dispatch } = useStore();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryKey>('food');
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);

  useEffect(() => {
    open = (e) => {
      setExpense(e);
      setAmount(String(e.amount));
      setCategory(e.category);
      setNote(e.note);
      setTried(false);
    };
    return () => {
      open = null;
    };
  }, []);

  const value = parseAmount(amount);
  const error = tried ? amountError(value) : null;

  const save = () => {
    setTried(true);
    if (!expense || amountError(value)) return tap('warning');
    dispatch({ type: 'updateExpense', id: expense.id, patch: { amount: value, category, note: note.trim() } });
    setExpense(null);
    showToast('Expense updated');
  };

  const remove = () => {
    if (!expense) return;
    const deleted = expense;
    dispatch({ type: 'deleteExpense', id: deleted.id });
    setExpense(null);
    // Undo is kinder than an "are you sure?" dialog: nothing is lost by a wrong tap.
    showToast(`Deleted ${deleted.note || categoryOf(deleted.category).label} · ${peso(deleted.amount)}`, {
      label: 'Undo',
      onPress: () => dispatch({ type: 'restoreExpense', expense: deleted }),
    });
  };

  return (
    <Sheet visible={!!expense} onClose={() => setExpense(null)} title="Edit expense">
      {expense ? (
        <Muted>
          {new Date(expense.date).toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })} ·{' '}
          {new Date(expense.date).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}
        </Muted>
      ) : null}
      <Field label="Amount (₱)" keyboardType="decimal-pad" inputMode="decimal" value={amount} onChangeText={(t) => setAmount(cleanAmount(t))} error={error} selectTextOnFocus />
      <View style={{ gap: 10 }}>
        <Label>Category</Label>
        <CategoryGrid value={category} onChange={setCategory} />
      </View>
      <Field label="Note (optional)" value={note} onChangeText={setNote} maxLength={60} returnKeyType="done" onSubmitEditing={save} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label="Delete" icon="trash-outline" variant="dangerSoft" onPress={remove} a11yLabel="Delete expense" />
        <Button label="Save changes" onPress={save} style={{ flex: 1 }} />
      </View>
    </Sheet>
  );
}
