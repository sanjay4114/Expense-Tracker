import { useState, useEffect, useCallback } from "react";
import { Expense, expenseApi, budgetApi, Budget } from "@/lib/api";
import { demoExpenses, demoBudget } from "@/lib/demoData";
import { useToast } from "@/hooks/use-toast";

// Tracks whether we're using demo mode (backend unavailable)
let useDemo = false;

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await expenseApi.getAll();
      setExpenses(data);
      useDemo = false;
    } catch {
      // Fallback to demo data
      useDemo = true;
      setExpenses(demoExpenses);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const addExpense = async (data: Omit<Expense, "id" | "userId">) => {
    if (useDemo) {
      const newExp = { ...data, id: Date.now(), userId: 1 };
      setExpenses(prev => [newExp, ...prev]);
      toast({ title: "Expense added (demo mode)" });
      return;
    }
    try {
      const created = await expenseApi.create(data);
      setExpenses(prev => [created, ...prev]);
      toast({ title: "Expense added" });
    } catch (err: any) {
      toast({ title: "Failed to add expense", description: err.message, variant: "destructive" });
    }
  };

  const updateExpense = async (id: number, data: Omit<Expense, "id" | "userId">) => {
    if (useDemo) {
      setExpenses(prev => prev.map(e => (e.id === id ? { ...e, ...data } : e)));
      toast({ title: "Expense updated (demo mode)" });
      return;
    }
    try {
      const updated = await expenseApi.update(id, data);
      setExpenses(prev => prev.map(e => (e.id === id ? updated : e)));
      toast({ title: "Expense updated" });
    } catch (err: any) {
      toast({ title: "Failed to update expense", description: err.message, variant: "destructive" });
    }
  };

  const deleteExpense = async (id: number) => {
    if (useDemo) {
      setExpenses(prev => prev.filter(e => e.id !== id));
      toast({ title: "Expense deleted (demo mode)" });
      return;
    }
    try {
      await expenseApi.delete(id);
      setExpenses(prev => prev.filter(e => e.id !== id));
      toast({ title: "Expense deleted" });
    } catch (err: any) {
      toast({ title: "Failed to delete expense", description: err.message, variant: "destructive" });
    }
  };

  return { expenses, loading, addExpense, updateExpense, deleteExpense, refetch: fetchExpenses };
}

export function useBudget() {
  const [budget, setBudget] = useState<Budget | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    budgetApi.get().then(setBudget).catch(() => setBudget(demoBudget));
  }, []);

  const setBudgetAmount = async (amount: number) => {
    if (useDemo) {
      setBudget({ id: 1, userId: 1, monthlyBudget: amount });
      toast({ title: "Budget updated (demo mode)" });
      return;
    }
    try {
      const b = await budgetApi.set(amount);
      setBudget(b);
      toast({ title: "Budget updated" });
    } catch {
      setBudget({ id: 1, userId: 1, monthlyBudget: amount });
      toast({ title: "Budget updated (demo mode)" });
    }
  };

  return { budget, setBudgetAmount };
}
