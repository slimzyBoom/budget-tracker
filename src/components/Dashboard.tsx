import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Plus, LogOut } from 'lucide-react';
import { ExpenseForm } from './ExpenseForm';
import { ExpenseList } from './ExpenseList';
import { SpendingChart } from './SpendingChart';
import { GoalsTracker } from './GoalsTracker';
import { StatsOverview } from './StatsOverview';
import { Toaster } from './ui/sonner';
import { toast } from 'sonner';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
}

export const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Other',
];

interface DashboardProps {
  user: any;
  accessToken: string;
  onLogout: () => void;
}

export function Dashboard({ user, accessToken, onLogout }: DashboardProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-6dbe7269`;

  // Load data from server
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Fetch expenses
      const expensesRes = await fetch(`${serverUrl}/expenses`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      
      if (expensesRes.ok) {
        const { expenses: fetchedExpenses } = await expensesRes.json();
        setExpenses(fetchedExpenses || []);
      } else {
        console.error('Failed to fetch expenses:', await expensesRes.text());
      }

      // Fetch goals
      const goalsRes = await fetch(`${serverUrl}/goals`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      
      if (goalsRes.ok) {
        const { goals: fetchedGoals } = await goalsRes.json();
        setGoals(fetchedGoals || []);
      } else {
        console.error('Failed to fetch goals:', await goalsRes.text());
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    try {
      const newExpense = {
        ...expense,
        id: Date.now().toString(),
      };

      const res = await fetch(`${serverUrl}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(newExpense),
      });

      if (!res.ok) {
        throw new Error('Failed to add expense');
      }

      const { expense: savedExpense } = await res.json();
      setExpenses([savedExpense, ...expenses]);
    } catch (error) {
      console.error('Error adding expense:', error);
      toast.error('Failed to add expense');
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      const res = await fetch(`${serverUrl}/expenses/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!res.ok) {
        throw new Error('Failed to delete expense');
      }

      setExpenses(expenses.filter(exp => exp.id !== id));
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error('Failed to delete expense');
    }
  };

  const addGoal = async (goal: Omit<Goal, 'id'>) => {
    try {
      const newGoal = {
        ...goal,
        id: Date.now().toString(),
      };

      const res = await fetch(`${serverUrl}/goals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(newGoal),
      });

      if (!res.ok) {
        throw new Error('Failed to add goal');
      }

      const { goal: savedGoal } = await res.json();
      setGoals([...goals, savedGoal]);
    } catch (error) {
      console.error('Error adding goal:', error);
      toast.error('Failed to add goal');
    }
  };

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    try {
      const res = await fetch(`${serverUrl}/goals/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        throw new Error('Failed to update goal');
      }

      const { goal: updatedGoal } = await res.json();
      setGoals(goals.map(goal => goal.id === id ? updatedGoal : goal));
    } catch (error) {
      console.error('Error updating goal:', error);
      toast.error('Failed to update goal');
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      const res = await fetch(`${serverUrl}/goals/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!res.ok) {
        throw new Error('Failed to delete goal');
      }

      setGoals(goals.filter(goal => goal.id !== id));
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast.error('Failed to delete goal');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto p-4 md:p-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-slate-900 mb-2">SmartSaver</h1>
            <p className="text-slate-600">
              Welcome back, {user?.user_metadata?.name || 'User'}
            </p>
          </div>
          <Button variant="outline" onClick={onLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log Out
          </Button>
        </div>

        {/* Stats Overview */}
        <StatsOverview expenses={expenses} goals={goals} />

        {/* Main Content */}
        <Tabs defaultValue="expenses" className="mt-8">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
          </TabsList>

          {/* Expenses Tab */}
          <TabsContent value="expenses" className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-slate-900">Your Expenses</h2>
                <p className="text-slate-600">Manage and track your daily expenses</p>
              </div>
              <Button onClick={() => setIsExpenseFormOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Expense
              </Button>
            </div>
            <ExpenseList expenses={expenses} onDelete={deleteExpense} />
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-4">
            <div>
              <h2 className="text-slate-900">Spending Insights</h2>
              <p className="text-slate-600">Visualize your spending patterns and trends</p>
            </div>
            <SpendingChart expenses={expenses} />
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals" className="space-y-4">
            <div>
              <h2 className="text-slate-900">Savings Goals</h2>
              <p className="text-slate-600">Set and track your financial goals</p>
            </div>
            <GoalsTracker 
              goals={goals} 
              onAddGoal={addGoal}
              onUpdateGoal={updateGoal}
              onDeleteGoal={deleteGoal}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Expense Form Dialog */}
      <ExpenseForm 
        open={isExpenseFormOpen}
        onOpenChange={setIsExpenseFormOpen}
        onSubmit={addExpense}
      />

      <Toaster />
    </div>
  );
}
