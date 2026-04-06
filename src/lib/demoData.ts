import { Expense } from "@/lib/api";

// Demo data for when backend is unavailable
const today = new Date().toISOString().split("T")[0];
const thisMonth = new Date().getMonth();
const thisYear = new Date().getFullYear();

function dateInMonth(day: number): string {
  return `${thisYear}-${String(thisMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export const demoExpenses: Expense[] = [
  { id: 1, userId: 1, amount: 45.50, category: "Food", description: "Grocery shopping", date: dateInMonth(1) },
  { id: 2, userId: 1, amount: 12.00, category: "Transport", description: "Uber ride", date: dateInMonth(2) },
  { id: 3, userId: 1, amount: 89.99, category: "Shopping", description: "New shoes", date: dateInMonth(3) },
  { id: 4, userId: 1, amount: 150.00, category: "Bills", description: "Electricity bill", date: dateInMonth(5) },
  { id: 5, userId: 1, amount: 25.00, category: "Food", description: "Restaurant dinner", date: dateInMonth(7) },
  { id: 6, userId: 1, amount: 8.50, category: "Transport", description: "Bus pass", date: dateInMonth(8) },
  { id: 7, userId: 1, amount: 200.00, category: "Shopping", description: "Electronics", date: dateInMonth(10) },
  { id: 8, userId: 1, amount: 55.00, category: "Bills", description: "Internet bill", date: dateInMonth(12) },
  { id: 9, userId: 1, amount: 32.00, category: "Food", description: "Pizza night", date: dateInMonth(14) },
  { id: 10, userId: 1, amount: 15.00, category: "Other", description: "Book purchase", date: dateInMonth(15) },
  { id: 11, userId: 1, amount: 18.75, category: "Food", description: "Coffee & snacks", date: today },
  { id: 12, userId: 1, amount: 42.00, category: "Transport", description: "Gas fill-up", date: today },
];

export const demoBudget = { id: 1, userId: 1, monthlyBudget: 800 };
