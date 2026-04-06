import { useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useExpenses, useBudget } from "@/hooks/useExpenses";
import { DollarSign, TrendingUp, CalendarDays, AlertTriangle, Target, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useState } from "react";

const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Other"];
const COLORS = [
  "hsl(0, 72%, 55%)",
  "hsl(220, 70%, 50%)",
  "hsl(280, 60%, 55%)",
  "hsl(38, 92%, 55%)",
  "hsl(160, 60%, 45%)",
];

const fadeIn = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };
const stagger = { show: { transition: { staggerChildren: 0.08 } } };

export default function DashboardPage() {
  const { expenses, loading } = useExpenses();
  const { budget, setBudgetAmount } = useBudget();
  const [budgetInput, setBudgetInput] = useState("");

  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];

  const stats = useMemo(() => {
    const monthExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const totalMonth = monthExpenses.reduce((s, e) => s + e.amount, 0);
    const totalToday = expenses.filter(e => e.date === todayStr).reduce((s, e) => s + e.amount, 0);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysPassed = now.getDate();
    const dailyAverage = daysPassed > 0 ? totalMonth / daysPassed : 0;
    const remaining = (budget?.monthlyBudget || 0) - totalMonth;
    const exceeded = remaining < 0;

    const categoryTotals = CATEGORIES.map(cat => ({
      name: cat,
      value: monthExpenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0),
    })).filter(c => c.value > 0);

    const highestCategory = categoryTotals.length > 0
      ? categoryTotals.reduce((a, b) => (a.value > b.value ? a : b)).name
      : "N/A";

    return { totalMonth, totalToday, dailyAverage, remaining, exceeded, categoryTotals, highestCategory };
  }, [expenses, budget, todayStr]);

  // Monthly bar chart: last 6 months
  const monthlyData = useMemo(() => {
    const data: { name: string; amount: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = d.toLocaleString("default", { month: "short" });
      const total = expenses
        .filter(e => {
          const ed = new Date(e.date);
          return ed.getMonth() === d.getMonth() && ed.getFullYear() === d.getFullYear();
        })
        .reduce((s, e) => s + e.amount, 0);
      data.push({ name: month, amount: parseFloat(total.toFixed(2)) });
    }
    return data;
  }, [expenses]);

  const recentExpenses = useMemo(
    () => [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5),
    [expenses]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const cards = [
    { title: "This Month", value: `$${stats.totalMonth.toFixed(2)}`, icon: TrendingUp, color: "text-primary" },
    { title: "Today", value: `$${stats.totalToday.toFixed(2)}`, icon: CalendarDays, color: "text-accent" },
    { title: "Daily Average", value: `$${stats.dailyAverage.toFixed(2)}`, icon: DollarSign, color: "text-muted-foreground" },
    {
      title: "Remaining Budget",
      value: budget ? `$${stats.remaining.toFixed(2)}` : "Not set",
      icon: stats.exceeded ? AlertTriangle : Target,
      color: stats.exceeded ? "text-destructive" : "text-success",
    },
  ];

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
      {/* Budget exceeded warning */}
      {stats.exceeded && (
        <motion.div variants={fadeIn}>
          <Card className="border-destructive bg-destructive/5">
            <CardContent className="flex items-center gap-3 py-3">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <span className="font-medium text-destructive">Budget Limit Exceeded! You've overspent by ${Math.abs(stats.remaining).toFixed(2)}</span>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <motion.div key={c.title} variants={fadeIn}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{c.title}</p>
                    <p className={`text-2xl font-heading font-bold ${c.color}`}>{c.value}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                    <c.icon className={`h-5 w-5 ${c.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Budget setter */}
      <motion.div variants={fadeIn}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-heading">Monthly Budget</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Input
              type="number"
              placeholder={budget ? `Current: $${budget.monthlyBudget}` : "Set budget..."}
              value={budgetInput}
              onChange={e => setBudgetInput(e.target.value)}
              className="max-w-[200px]"
            />
            <Button onClick={() => { if (budgetInput) { setBudgetAmount(Number(budgetInput)); setBudgetInput(""); } }}>
              Set Budget
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={fadeIn}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-heading">Category Spending</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {stats.categoryTotals.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.categoryTotals} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {stats.categoryTotals.map((_, i) => (
                        <Cell key={i} fill={COLORS[CATEGORIES.indexOf(stats.categoryTotals[i].name)] || COLORS[4]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">No expenses yet</div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeIn}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-heading">Monthly Expenses</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
                  <Bar dataKey="amount" fill="hsl(220, 70%, 50%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent transactions & top category */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={fadeIn} className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-heading">Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentExpenses.map(e => (
                  <div key={e.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="font-medium text-sm">{e.description}</p>
                      <p className="text-xs text-muted-foreground">{e.category} · {e.date}</p>
                    </div>
                    <span className="font-heading font-semibold text-destructive">-${e.amount.toFixed(2)}</span>
                  </div>
                ))}
                {recentExpenses.length === 0 && <p className="text-muted-foreground text-sm">No transactions yet</p>}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeIn}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-heading">Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground">Highest Spending Category</p>
                <p className="font-heading font-semibold text-lg">{stats.highestCategory}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Daily Average vs Today</p>
                <p className={`font-heading font-semibold ${stats.totalToday > stats.dailyAverage ? "text-destructive" : "text-success"}`}>
                  {stats.totalToday > stats.dailyAverage ? "⚠ Above average today" : "✓ Within average"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Transactions</p>
                <p className="font-heading font-semibold text-lg">{expenses.length}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
