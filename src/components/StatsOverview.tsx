import { Expense, Goal } from './Dashboard';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { DollarSign, TrendingDown, Target, Calendar } from 'lucide-react';

interface StatsOverviewProps {
  expenses: Expense[];
  goals: Goal[];
}

export function StatsOverview({ expenses, goals }: StatsOverviewProps) {
  // Calculate total spending
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Calculate this month's spending
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const monthlySpent = expenses
    .filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
    })
    .reduce((sum, exp) => sum + exp.amount, 0);

  // Calculate total savings progress
  const totalSavingsGoal = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);

  // Calculate average daily spending (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentExpenses = expenses.filter(exp => new Date(exp.date) >= thirtyDaysAgo);
  const avgDailySpending = recentExpenses.length > 0 
    ? recentExpenses.reduce((sum, exp) => sum + exp.amount, 0) / 30
    : 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Total Spent */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-slate-600">Total Spent</CardTitle>
          <DollarSign className="h-4 w-4 text-slate-400" />
        </CardHeader>
        <CardContent>
          <div className="text-slate-900">${totalSpent.toFixed(2)}</div>
          <p className="text-slate-500">All time</p>
        </CardContent>
      </Card>

      {/* This Month */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-slate-600">This Month</CardTitle>
          <Calendar className="h-4 w-4 text-slate-400" />
        </CardHeader>
        <CardContent>
          <div className="text-slate-900">${monthlySpent.toFixed(2)}</div>
          <p className="text-slate-500">
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </CardContent>
      </Card>

      {/* Average Daily */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-slate-600">Daily Average</CardTitle>
          <TrendingDown className="h-4 w-4 text-slate-400" />
        </CardHeader>
        <CardContent>
          <div className="text-slate-900">${avgDailySpending.toFixed(2)}</div>
          <p className="text-slate-500">Last 30 days</p>
        </CardContent>
      </Card>

      {/* Savings Progress */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-slate-600">Savings</CardTitle>
          <Target className="h-4 w-4 text-slate-400" />
        </CardHeader>
        <CardContent>
          <div className="text-slate-900">
            ${totalSaved.toFixed(2)}
            {totalSavingsGoal > 0 && <span className="text-slate-500"> / ${totalSavingsGoal.toFixed(2)}</span>}
          </div>
          <p className="text-slate-500">
            {totalSavingsGoal > 0 
              ? `${((totalSaved / totalSavingsGoal) * 100).toFixed(0)}% of goal`
              : 'No active goals'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
