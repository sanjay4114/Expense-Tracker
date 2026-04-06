import { useMemo } from "react";
import { motion } from "framer-motion";
import { useExpenses, useBudget } from "@/hooks/useExpenses";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2 } from "lucide-react";

const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Other"];
const COLORS = ["hsl(0,72%,55%)", "hsl(220,70%,50%)", "hsl(280,60%,55%)", "hsl(38,92%,55%)", "hsl(160,60%,45%)"];

export default function ReportsPage() {
  const { expenses, loading } = useExpenses();
  const { budget } = useBudget();
  const now = new Date();

  const monthExpenses = useMemo(
    () => expenses.filter(e => { const d = new Date(e.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }),
    [expenses]
  );

  const totalMonth = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const dailyAvg = now.getDate() > 0 ? totalMonth / now.getDate() : 0;

  const catData = CATEGORIES.map(c => ({
    name: c,
    value: monthExpenses.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0),
  })).filter(c => c.value > 0);

  // Daily breakdown for current month
  const dailyData = useMemo(() => {
    const map: Record<number, number> = {};
    monthExpenses.forEach(e => { const day = new Date(e.date).getDate(); map[day] = (map[day] || 0) + e.amount; });
    return Array.from({ length: now.getDate() }, (_, i) => ({ day: i + 1, amount: parseFloat((map[i + 1] || 0).toFixed(2)) }));
  }, [monthExpenses]);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Monthly Total</p>
            <p className="text-2xl font-heading font-bold text-primary">${totalMonth.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Daily Average</p>
            <p className="text-2xl font-heading font-bold">${dailyAvg.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Budget Remaining</p>
            <p className={`text-2xl font-heading font-bold ${budget && totalMonth > budget.monthlyBudget ? "text-destructive" : "text-success"}`}>
              {budget ? `$${(budget.monthlyBudget - totalMonth).toFixed(2)}` : "Not set"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown */}
        <Card>
          <CardHeader><CardTitle className="text-base font-heading">Category Breakdown</CardTitle></CardHeader>
          <CardContent>
            {catData.length > 0 ? (
              <>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50}>
                        {catData.map((entry, i) => <Cell key={i} fill={COLORS[CATEGORIES.indexOf(entry.name)] || COLORS[4]} />)}
                      </Pie>
                      <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-4">
                  {catData.sort((a, b) => b.value - a.value).map((c, i) => (
                    <div key={c.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[CATEGORIES.indexOf(c.name)] }} />
                        <span>{c.name}</span>
                      </div>
                      <span className="font-medium">${c.value.toFixed(2)} ({((c.value / totalMonth) * 100).toFixed(0)}%)</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-muted-foreground text-center py-8">No data this month</p>
            )}
          </CardContent>
        </Card>

        {/* Daily spending */}
        <Card>
          <CardHeader><CardTitle className="text-base font-heading">Daily Spending</CardTitle></CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} labelFormatter={l => `Day ${l}`} />
                <Bar dataKey="amount" fill="hsl(220, 70%, 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
