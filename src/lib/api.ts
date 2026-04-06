const API_BASE = "http://localhost:8080/api";

function getHeaders(): HeadersInit {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...getHeaders(), ...(options.headers || {}) },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ token: string }>("/register", { method: "POST", body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<{ token: string }>("/login", { method: "POST", body: JSON.stringify(data) }),
};

// Expenses
export interface Expense {
  id: number;
  userId: number;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export const expenseApi = {
  getAll: () => request<Expense[]>("/expenses"),
  create: (data: Omit<Expense, "id" | "userId">) =>
    request<Expense>("/expenses", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Omit<Expense, "id" | "userId">) =>
    request<Expense>(`/expenses/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<void>(`/expenses/${id}`, { method: "DELETE" }),
};

// Budget
export interface Budget {
  id: number;
  userId: number;
  monthlyBudget: number;
}

export const budgetApi = {
  get: () => request<Budget>("/budget"),
  set: (monthlyBudget: number) =>
    request<Budget>("/budget", { method: "POST", body: JSON.stringify({ monthlyBudget }) }),
};

// Summary
export interface MonthlySummary {
  totalMonth: number;
  totalToday: number;
  dailyAverage: number;
  remainingBudget: number;
  budgetExceeded: boolean;
}

export interface CategorySummary {
  category: string;
  total: number;
}

export const summaryApi = {
  monthly: () => request<MonthlySummary>("/summary/month"),
  category: () => request<CategorySummary[]>("/summary/category"),
};
